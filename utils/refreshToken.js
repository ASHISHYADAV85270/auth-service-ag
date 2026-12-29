import crypto from 'crypto';

// Generate random refresh token
export const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString('hex');
};

// Hash refresh token before storing in DB
export const hashRefreshToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};