import bcrypt from 'bcrypt';

import pool from '../config/db.js';
import { TABLES } from '../constants/db.constants.js';



const normalizeEmail = (email) => email.trim().toLowerCase();

// REGISTER USER

export const registerUser = async (req, res) => {
    const client = await pool.connect();

    try {
        const { name, email, gender, phone, status } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required'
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

        console.log('Registering user:', { name, email: normalizedEmail, gender, phone, status });
        // Hash password
        const hashedPassword = await bcrypt.hash(email, 10);

        // Insert into userslist
        const result = await client.query(
            `INSERT INTO ${TABLES.USERSLIST}
                (name, email, gender, phone, status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING user_id, name, email`,
            [name.trim(), normalizedEmail, gender, phone, status]
        );

        const userId = result.rows[0].user_id;

        // Insert into auth_table
        const authResult = await client.query(
            `INSERT INTO ${TABLES.AUTHTABLE}
                (user_id, email, hashed_password)
             VALUES ($1, $2, $3)`,
            [userId, normalizedEmail, hashedPassword]
        );

        // Both inserts successful
        await client.query('COMMIT');

        return res.status(201).json({
            success: true,
            message: `User registered successfully u can login with your email ${normalizedEmail} `,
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
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        const result = await pool.query(
            `SELECT u.user_id , u.name , a.hashed_password FROM userslist u
            LEFT JOIN auth_table a ON a.user_id = u.user_id
            WHERE u.email = $1
            RETURNING u.user_id , u.name , a.hashed_password`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Please Verify Your Credentials'
            });
        }

        const user = result.rows[0];
        const passwordMatches = await bcrypt.compare(password, user.hashed_password);

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                created_at: user.created_at
            }
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};