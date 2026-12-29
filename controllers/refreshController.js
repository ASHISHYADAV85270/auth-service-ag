import pool from '../config/db.js';
import { generateTokenPair } from '../services/tokenService.js';
import { setAuthCookies } from '../services/cookieService.js';

export const refreshAccessToken = async (req, res) => {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
        return res.status(401).json({
            message: 'Invalid or expired refresh token'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Find refresh token and lock its row
        const result = await client.query(
            `SELECT
                rt.id,
                rt.user_id,
                rt.expires_at,
                rt.revoked_at,
                u.email
             FROM refresh_tokens rt
             JOIN userslist u ON u.user_id = rt.user_id
             WHERE rt.token_hash = $1
             FOR UPDATE OF rt`,
            [oldRefreshToken]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(401).json({
                message: 'Invalid refresh token'
            });
        }

        const tokenRecord = result.rows[0];

        // Check whether token is revoked
        if (tokenRecord.revoked_at) {
            await client.query('ROLLBACK');

            return res.status(401).json({
                message: 'Refresh token revoked'
            });
        }

        // Check expiry
        if (new Date(tokenRecord.expires_at) <= new Date()) {
            await client.query('ROLLBACK');

            return res.status(401).json({
                message: 'Refresh token expired'
            });
        }

        // Generate new tokens
        const user = {
            user_id: tokenRecord.user_id,
            email: tokenRecord.email
        };
        const { authToken : newAuthToken, refreshToken : newRefreshToken , hashedRefreshToken : newHashedRefreshToken  , refreshTokenExpiry : newExpiry } = generateTokenPair(user);

        // Revoke old refresh token
        await client.query(
            `UPDATE refresh_tokens
             SET revoked_at = NOW()
             WHERE id = $1`,
            [tokenRecord.id]
        );

        // Store new refresh token
        await client.query(
            `INSERT INTO refresh_tokens
                (user_id, token_hash, expires_at)
             VALUES ($1, $2, $3)`,
            [
                user.user_id,
                newHashedRefreshToken,
                newExpiry
            ]
        );

        await client.query('COMMIT');

        setAuthCookies(res, newAuthToken, newHashedRefreshToken);

        return res.status(200).json({
            message: 'Tokens refreshed successfully'
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Refresh token error:', error);
        return res.status(500).json({
            message: 'Internal server error'
        });

    } finally {
        client.release();
    }
};