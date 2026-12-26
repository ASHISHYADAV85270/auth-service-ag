import pool from '../config/db.js';
import { TABLES } from '../constants/db.constants.js';

// CREATE USER
export const createUser = async (req, res) => {
    try {
        const { name, email } = req.body;

        const result = await pool.query(
            `INSERT INTO users (name, email)
             VALUES ($1, $2)
             RETURNING id, name, email, created_at`,
            [name, email]
        );

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL USERS
export const getUsers = async (req, res) => {
    try {
        console.log('Fetching users from the database...');
        const result = await pool.query(
            `SELECT id, name, email, created_at FROM ${TABLES.USERSLIST} ORDER BY created_at DESC`
        );

        res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};