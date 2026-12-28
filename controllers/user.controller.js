import pool from '../config/db.js';
import { TABLES } from '../constants/db.constants.js';

// GET ALL USERS
export const getUsers = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT user_id, name, email, created_at
             FROM ${TABLES.USERSLIST}
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
};