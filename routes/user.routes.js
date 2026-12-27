import express from 'express';

import {
    createUser,
    getUsers,
    registerUser,
    loginUser
} from '../controllers/user.controller.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// Existing routes
router.post('/', createUser);
router.get('/', getUsers);

export default router;