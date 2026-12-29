import jwt from 'jsonwebtoken';

export const generateAuthToken = (user) => {
    return jwt.sign(
        {
            userId: user.user_id,
            email: user.email,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '15m',
        }
    );
};