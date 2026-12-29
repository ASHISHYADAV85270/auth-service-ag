import express from 'express';
import { verifyAuthToken } from '../middlewares/authMiddleware.js';
import {
    getUsers
} from '../controllers/user.controller.js';

const router = express.Router();

router.get('/', verifyAuthToken, getUsers);

export default router;