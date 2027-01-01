import transporter from '../config/email.config.js';

const sendEmail = async ({
    to,
    subject,
    html
}) => {

    try {
        const response = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            html
        });

        return response;

    } catch (error) {
        console.error('Email sending failed:', error);
        throw error;
    }
};


// Registration of User
export const sendRegistrationEmail = async (
    email,
    emailCredentials,
    passwordCredentials,
) => {

    return sendEmail({
        to: email,
        subject: 'Welcome to Our Authentication System',
        html: `
            <h2>Welcome!</h2>
            <p>Please Login Using these Credentials.</p>
            <p>Email: ${emailCredentials}</p>
            <p>Password: ${passwordCredentials}</p>
        `
    });
};

// Email verification
export const sendVerificationEmail = async (
    email,
    verificationLink
) => {

    return sendEmail({
        to: email,
        subject: 'Verify your email',
        html: `
            <h2>Welcome!</h2>
            <p>Please verify your email address.</p>
            <a href="${verificationLink}">
                Verify Email
            </a>
        `
    });
};

// OTP email
export const sendOTPEmail = async (
    email,
    otp
) => {

    return sendEmail({
        to: email,
        subject: 'Your OTP',
        html: `
            <h2>Your OTP is ${otp}</h2>
            <p>This OTP will expire in 5 minutes.</p>
        `
    });
};

// Password reset
export const sendResetPasswordEmail = async (
    email
) => {

    return sendEmail({
        to: email,
        subject: 'Your Password Has been Reset Successfully',
        html: `
            <h2>Password Reset</h2>
            <p>Your password has been reset successfully.</p>
        `
    });
};


// Forget password 
export const sendForgetPasswordEmail = async (
    email,
    newPassword     
) => {

    return sendEmail({
        to: email,
        subject: 'Your Password Has been Reset Successfully',
        html: `
            <h2>Here are your new credentials</h2>
            <p>Your password has been reset successfully.</p>
            <p>Email: ${email}</p>
            <p>Password: ${newPassword}</p>
        `
    });
}