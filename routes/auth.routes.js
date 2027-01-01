import express from 'express';
import {verifyAuthToken} from '../middlewares/authMiddleware.js';

import {
    registerUser,
    loginUser,
    resetPassword,
    forgetPassword
} from '../controllers/auth.controller.js';

import {
    refreshAccessToken
} from '../controllers/refreshController.js';

const router = express.Router();

router.post('/register', verifyAuthToken, registerUser);
router.post('/reset-password', verifyAuthToken, resetPassword);
router.post('/forget-password', forgetPassword);
router.post('/login', loginUser);
router.post('/refresh', refreshAccessToken);

export default router;