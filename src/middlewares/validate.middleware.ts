import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import httpStatus from 'http-status';
import { ApiError } from '../utils/ApiError';

const validate = (schema: ZodSchema<any>) => (req: Request, res: Response, next: NextFunction) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (error) {
        if (error instanceof ZodError) {
            const errorMessage = (error as any).errors.map((details: any) => details.message).join(', ');
            next(new ApiError(httpStatus.BAD_REQUEST, errorMessage));
        } else {
            next(error);
        }
    }
};

export default validate;
