import { z } from 'zod';

const password = z.string().min(8, 'Password must be at least 8 characters');

const register = z.object({
    body: z.object({
        email: z.string().email(),
        password: password,
        username: z.string().min(1),
        phone: z.string().optional(),
    }),
});

const login = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string(),
    }),
});

const logout = z.object({
    body: z.object({
        refreshToken: z.string(),
    }),
});

const refreshTokens = z.object({
    body: z.object({
        refreshToken: z.string(),
    }),
});

const forgotPassword = z.object({
    body: z.object({
        email: z.string().email(),
    }),
});

const resetPassword = z.object({
    query: z.object({
        token: z.string(),
    }),
    body: z.object({
        password: password,
    }),
});

const verifyOtp = z.object({
    body: z.object({
        email: z.string().email(),
        otp: z.string().length(6),
    }),
});

export default {
    register,
    login,
    logout,
    refreshTokens,
    forgotPassword,
    resetPassword,
    verifyOtp
};
