import express from 'express';
import {verifyAuthToken} from '../middlewares/authMiddleware.js';

import {
    registerUser,
    loginUser,
} from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', verifyAuthToken, registerUser);
router.post('/login', loginUser);

export default router;