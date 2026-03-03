import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode } from '../utils/AppError.js';

export const notFound = (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404, ErrorCode.NOT_FOUND));
};
