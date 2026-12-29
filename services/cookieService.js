const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/'
};

export const setAuthCookies = (res, authToken, refreshToken) => {

    res.cookie('authToken', authToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

export const clearAuthCookies = (res) => {
    res.clearCookie('authToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);
};