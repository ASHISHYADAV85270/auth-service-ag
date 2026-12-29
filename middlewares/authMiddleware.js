import jwt from 'jsonwebtoken';

export const verifyAuthToken = (req, res, next) => {
    try {
        const token = req.cookies?.authToken;

        if (!token) {
            return res.status(401).json({
                message: 'Invalid or expired token'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};