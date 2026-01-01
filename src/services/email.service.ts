import nodemailer from 'nodemailer';
import config from '../config/config';
import logger from '../config/logger';

const transport = nodemailer.createTransport(config.email.smtp);

/* istanbul ignore next */
if (config.env !== 'test') {
    transport
        .verify()
        .then(() => logger.info('Connected to email server'))
        .catch(() => logger.warn('Unable to connect to email server. Make sure you have configured the SMTP options in .env'));
}

const sendEmail = async (to: string, subject: string, text: string): Promise<void> => {
    const msg = { from: config.email.from, to, subject, text };
    await transport.sendMail(msg);
};

const sendResetPasswordEmail = async (to: string, token: string): Promise<void> => {
    const subject = 'Reset password';
    // replace valid url
    const resetPasswordUrl = `http://link-to-app/reset-password?token=${token}`;
    const text = `Dear user,
To reset your password, click on this link: ${resetPasswordUrl}
If you did not request any password resets, then ignore this email.`;
    await sendEmail(to, subject, text);
};

const sendVerificationEmail = async (to: string, otp: string): Promise<void> => {
    const subject = 'Email Verification';
    const text = `Dear user,
To verify your email, use this OTP: ${otp}
If you did not create an account, then ignore this email.`;
    await sendEmail(to, subject, text);
};

export default {
    transport,
    sendEmail,
    sendResetPasswordEmail,
    sendVerificationEmail,
};
