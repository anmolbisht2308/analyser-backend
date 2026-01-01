import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../utils/catchAsync';
import authService from '../services/auth.service';
import tokenService from '../services/token.service';
import emailService from '../services/email.service';

const register = catchAsync(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    res.status(httpStatus.CREATED).send({ user, message: 'OTP sent to email' });
});

const login = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = await authService.loginUserWithEmailAndPassword(email, password);
    const tokens = await tokenService.generateAuthTokens(user);
    res.send({ user, tokens });
});

const logout = catchAsync(async (req: Request, res: Response) => {
    await authService.logout(req.body.refreshToken);
    res.status(httpStatus.NO_CONTENT).send();
});

const refreshTokens = catchAsync(async (req: Request, res: Response) => {
    const tokens = await authService.refreshAuth(req.body.refreshToken);
    res.send({ ...tokens });
});

const forgotPassword = catchAsync(async (req: Request, res: Response) => {
    const resetPasswordToken = await tokenService.generateResetPasswordToken(req.body.email);
    await emailService.sendResetPasswordEmail(req.body.email, resetPasswordToken);
    res.status(httpStatus.NO_CONTENT).send();
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
    await authService.resetPassword(req.query.token as string, req.body.password);
    res.status(httpStatus.NO_CONTENT).send();
});

const verifyOtp = catchAsync(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const user = await authService.verifyOtp(email, otp);
    const tokens = await tokenService.generateAuthTokens(user);
    res.send({ user, tokens });
});

const updatePassword = catchAsync(async (req: Request, res: Response) => {
    // @ts-ignore
    await authService.updatePassword(req.user.id, req.body.oldPassword, req.body.newPassword);
    res.status(httpStatus.NO_CONTENT).send();
});

export default {
    register,
    login,
    logout,
    refreshTokens,
    forgotPassword,
    resetPassword,
    verifyOtp,
    updatePassword // Export added
};
