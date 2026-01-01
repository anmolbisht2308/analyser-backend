import httpStatus from 'http-status';
import tokenService from './token.service';
import userService from './user.service';
import Token from '../models/token.model';
import { ApiError } from '../utils/ApiError';
import { tokenTypes } from '../config/tokens';
import { IUser } from '../models/user.model';
import emailService from './email.service';

const loginUserWithEmailAndPassword = async (email: string, password: string): Promise<IUser> => {
    const user = await userService.getUserByEmail(email);
    if (!user || !(await user.isPasswordMatch(password))) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
    }
    return user;
};

const logout = async (refreshToken: string): Promise<void> => {
    const refreshTokenDoc = await Token.findOne({ token: refreshToken, type: tokenTypes.REFRESH, blacklisted: false });
    if (!refreshTokenDoc) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Not found');
    }
    await refreshTokenDoc.deleteOne();
};

const refreshAuth = async (refreshToken: string): Promise<object> => {
    try {
        const refreshTokenDoc = await tokenService.verifyToken(refreshToken, tokenTypes.REFRESH);
        const user = await userService.getUserById(refreshTokenDoc.user.toString());
        if (!user) {
            throw new Error();
        }
        await refreshTokenDoc.deleteOne();
        return tokenService.generateAuthTokens(user);
    } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate');
    }
};

const resetPassword = async (resetPasswordToken: string, newPassword: string): Promise<void> => {
    try {
        const resetPasswordTokenDoc = await tokenService.verifyToken(resetPasswordToken, tokenTypes.RESET_PASSWORD);
        const user = await userService.getUserById(resetPasswordTokenDoc.user.toString());
        if (!user) {
            throw new Error();
        }
        await userService.updateUserById(user.id, { password: newPassword });
        await Token.deleteMany({ user: user.id as any, type: tokenTypes.RESET_PASSWORD });
    } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Password reset failed');
    }
};

const verifyEmail = async (verifyEmailToken: string): Promise<void> => {
    try {
        const verifyEmailTokenDoc = await tokenService.verifyToken(verifyEmailToken, tokenTypes.VERIFY_EMAIL);
        const user = await userService.getUserById(verifyEmailTokenDoc.user.toString());
        if (!user) {
            throw new Error();
        }
        await Token.deleteMany({ user: user.id as any, type: tokenTypes.VERIFY_EMAIL });
        await userService.updateUserById(user.id, { isEmailVerified: true });
    } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Email verification failed');
    }
};

const register = async (userBody: any): Promise<IUser> => {
    const user = await userService.createUser(userBody);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await userService.updateUserById(user.id, { otp, otpExpires: new Date(Date.now() + 10 * 60 * 1000) });
    await emailService.sendVerificationEmail(user.email, otp);
    return user;
};

const verifyOtp = async (email: string, otp: string): Promise<IUser> => {
    const user = await userService.getUserByEmail(email);
    if (!user) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    if (user.otp !== otp || (user.otpExpires && user.otpExpires < new Date())) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid or expired OTP');
    }
    await userService.updateUserById(user.id, { isEmailVerified: true, otp: undefined, otpExpires: undefined });
    return user;
};

const updatePassword = async (userId: string, oldPassword: string, newPassword: string): Promise<void> => {
    const user = await userService.getUserById(userId);
    if (!user || !(await user.isPasswordMatch(oldPassword))) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect old password');
    }
    await userService.updateUserById(userId, { password: newPassword });
};

export default {
    loginUserWithEmailAndPassword,
    logout,
    refreshAuth,
    resetPassword,
    verifyEmail,
    register,
    verifyOtp,
    updatePassword // Export added
};
