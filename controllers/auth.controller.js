import bcrypt from 'bcrypt';

import pool from '../config/db.js';
import { TABLES } from '../constants/db.constants.js';
import { generateTokenPair } from '../services/tokenService.js';
import { setAuthCookies } from '../services/cookieService.js';
import { sendRegistrationEmail , sendForgetPasswordEmail } from '../services/email.service.js';
import { validateUser } from '../utils/user.validation.js';


const normalizeEmail = (email) => email.trim().toLowerCase();

// REGISTER USER

export const registerUser = async (req, res) => {
    const client = await pool.connect();

    try {
        const { name, email, gender, phone, status } = req.body;
        const validationError = validateUser(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }


        const normalizedEmail = normalizeEmail(email);

        // Start transaction
        await client.query('BEGIN');

        // Check existing user
        const existingUser = await client.query(
            `SELECT user_id FROM ${TABLES.USERSLIST} WHERE email = $1`,
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // Insert into userslist
        const result = await client.query(
            `INSERT INTO ${TABLES.USERSLIST}
            (name, email, gender, phone, status)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, name, email`,
            [name.trim(), normalizedEmail, gender, phone, status]
        );
        
        const userId = result.rows[0].user_id;
        // Hash password
        const hashedPassword = await bcrypt.hash(userId, 10);

        // Insert into auth_table
        const authResult = await client.query(
            `INSERT INTO ${TABLES.AUTHTABLE}
                (user_id, email, hashed_password)
             VALUES ($1, $2, $3)`,
            [userId, normalizedEmail, hashedPassword]
        );

        // Both inserts successful
        await client.query('COMMIT');

        await sendRegistrationEmail(normalizedEmail, normalizedEmail, userId);

        return res.status(201).json({
            success: true,
            message: `User registered successfully u can login with your email ${normalizedEmail} and your password is ${userId}`,
            data: {
                user: result.rows[0],
            }
        });

    } catch (error) {
        // Undo both inserts if anything fails
        await client.query('ROLLBACK');

        console.error('Registration error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });

    } finally {
        // Always release database connection
        client.release();
    }
};


// LOGIN USER
export const loginUser = async (req, res) => {
    const client = await pool.connect();
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }


        const normalizedEmail = normalizeEmail(email);


        // Start transaction
        await client.query('BEGIN');

        const result = await client.query(
            `SELECT u.user_id , u.name , u.email , u.gender , u.phone , a.hashed_password FROM userslist u
            LEFT JOIN auth_table a ON a.user_id = u.user_id
            WHERE u.email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(401).json({
                success: false,
                message: 'Please Verify Your Credentials'
            });
        }

        // whenever we are creating a authtoken we are using only user_id and email
        const user = { user_id: result.rows[0].user_id, email: result.rows[0].email };
        const passwordMatches = await bcrypt.compare(password, result.rows[0].hashed_password);

        if (!passwordMatches) {
            await client.query('ROLLBACK');
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        await client.query(
            `UPDATE auth_table SET last_logged_in = NOW() WHERE user_id = $1`,
            [user.user_id]
        );

        await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = NOW()
         WHERE user_id = $1
         AND revoked_at IS NULL`,
        [user.user_id]
        );

        const {
            authToken,
            hashedRefreshToken,
            refreshTokenExpiry
        } = generateTokenPair(user);


        await pool.query(
            `INSERT INTO refresh_tokens
                (user_id, token_hash, expires_at)
            VALUES ($1, $2, $3)`,
            [
                user.user_id,
                hashedRefreshToken,
                refreshTokenExpiry
            ]
        );

        await client.query('COMMIT');

        setAuthCookies(res, authToken, hashedRefreshToken);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
        });

    } catch (error) {
        console.error(error.message);
        await client.query('ROLLBACK');

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
    finally {
        client.release();
    }
};


export const resetPassword = async (req, res) => {
    const client = await pool.connect();
    try {
        const { email, newPassword , oldPassword } = req.body;
        console.log('Reset Password Request:', req.body);

        if (!email || !newPassword || !oldPassword) {
            return res.status(400).json({
                success: false,
                message: 'Email, new password, and old password are required'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        // Start transaction
        await client.query('BEGIN');

        const result = await client.query(
            `SELECT u.user_id , a.hashed_password FROM ${TABLES.USERSLIST} u
            INNER JOIN ${TABLES.AUTHTABLE} a ON u.user_id = a.user_id
            WHERE u.email = $1`,
            [normalizedEmail]
        )

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const userId = result.rows[0].user_id;
        const oldHashedPassword = result.rows[0].hashed_password;
        // verify old password
        const passwordMatches = await bcrypt.compare(oldPassword, oldHashedPassword);

        if (!passwordMatches) {
            await client.query('ROLLBACK');
            return res.status(401).json({
                success: false,
                message: 'Old password is incorrect'
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE ${TABLES.AUTHTABLE} SET hashed_password = $1 WHERE user_id = $2`,
            [hashedPassword, userId]
        );

        sendResetPasswordEmail(normalizedEmail);

        await client.query('COMMIT');

        return res.status(200).json({
            success: true,
            message: 'Password reset successful'
        });

    } catch (error) {
        console.error(error.message);
        await client.query('ROLLBACK');

        return res.status(500).json({
            success: false,
            message: 'Password reset failed'
        });
    } finally {
        client.release();
    }
}


export const forgetPassword = async (req, res) => {
    const client = await pool.connect();
    try {
        const { email } = req.body;
            if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        const normalizedEmail = normalizeEmail(email);
        // Start transaction
        await client.query('BEGIN');

        const result = await client.query(
            `SELECT u.user_id , a.hashed_password FROM ${TABLES.USERSLIST} u
            INNER JOIN ${TABLES.AUTHTABLE} a ON u.user_id = a.user_id
            WHERE u.email = $1`,
            [normalizedEmail]
        )

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const userId = result.rows[0].user_id;
        const newPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE ${TABLES.AUTHTABLE} SET hashed_password = $1 WHERE user_id = $2`,
            [hashedPassword, userId]
        );

        sendForgetPasswordEmail(normalizedEmail,newPassword);

        await client.query('COMMIT');

        return res.status(200).json({
            success: true,
            message: 'Forget Password successful, please check your email for the new password'
        });

    } catch (error) {
        console.error(error.message);
        await client.query('ROLLBACK');

        return res.status(500).json({
            success: false,
            message: 'Password reset failed'
        });
    } finally {
        client.release();
    }
}