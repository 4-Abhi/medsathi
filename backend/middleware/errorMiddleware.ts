import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode } from '../utils/AppError.js';
import logger from '../utils/logger.js';

const handleSequelizeError = (err: any) => {
    const message = err.errors ? err.errors.map((e: any) => e.message).join('. ') : err.message;
    return new AppError(message, 400, ErrorCode.VALIDATION_ERROR);
};

const handleJWTError = () => new AppError('Invalid token. Please log in again!', 401, ErrorCode.UNAUTHORIZED);

const handleJWTExpiredError = () => new AppError('Your token has expired! Please log in again.', 401, ErrorCode.UNAUTHORIZED);

const sendErrorDev = (err: AppError, res: Response) => {
    res.status(err.statusCode).json({
        success: false,
        status: err.statusCode,
        errorCode: err.errorCode,
        message: err.message,
        stack: err.stack,
        error: err,
    });
};

const sendErrorProd = (err: AppError, res: Response) => {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
        res.status(err.statusCode).json({
            success: false,
            errorCode: err.errorCode,
            message: err.message,
        });
    }
    // Programming or other unknown error: don't leak error details
    else {
        logger.error('ERROR 💥', err);
        res.status(500).json({
            success: false,
            errorCode: ErrorCode.INTERNAL_ERROR,
            message: 'Something went very wrong!',
        });
    }
};

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
    err.statusCode = err.statusCode || 500;
    err.errorCode = err.errorCode || ErrorCode.INTERNAL_ERROR;

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res);
    } else {
        let error = { ...err };
        error.message = err.message;
        error.stack = err.stack;

        if (err.name === 'SequelizeUniqueConstraintError' || err.name === 'SequelizeValidationError') error = handleSequelizeError(err);
        if (err.name === 'JsonWebTokenError') error = handleJWTError();
        if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

        sendErrorProd(error, res);
    }
};
