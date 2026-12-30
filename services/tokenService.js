import crypto from 'crypto';
import { generateAuthToken } from '../utils/jwt.js';

export const generateTokenPair = (user) => {
    const authToken = generateAuthToken(user);

    const refreshToken = crypto
        .randomBytes(64)
        .toString('hex');

    const hashedRefreshToken = crypto
        .createHash('sha256')
        .update(refreshToken)
        .digest('hex');


    const expiryDays = Number(
        process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 7
    );

    const refreshTokenExpiry = new Date(
        Date.now() + expiryDays * 24 * 60 * 60 * 1000
    );

     return {
        authToken,
        refreshToken,
        hashedRefreshToken,
        refreshTokenExpiry
    };
};