import cookieParser from 'cookie-parser';
import express from 'express';
import dotenv from 'dotenv';

import pool from './config/db.js';
import userRoutes from './routes/user.routes.js';
import authRoutes from './routes/auth.routes.js';

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

const startServer = async () => {
    try {
        await pool.query('SELECT NOW()');

        console.log('PostgreSQL connected successfully!');

        app.listen(process.env.PORT || 4000, () => {
            console.log(
                `Server running at http://localhost:${process.env.PORT || 4000}`
            );
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

startServer();