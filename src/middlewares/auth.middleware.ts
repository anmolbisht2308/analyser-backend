import { Request, Response, NextFunction } from 'express';
import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import config from '../config/config';
import { ApiError } from '../utils/ApiError';
import { User } from '../models';

const auth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new Error();
        }

        const token = authHeader.split(' ')[1];
        const payload: any = jwt.verify(token, config.jwt.secret);

        const user = await User.findById(payload.sub);
        if (!user) {
            throw new Error();
        }

        // @ts-ignore
        req.user = user;
        next();
    } catch (error) {
        next(new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate'));
    }
};

export default auth;
