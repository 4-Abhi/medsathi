import { Response } from 'express';

export const sendSuccess = (res: Response, data: any, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        data
    });
};

export const sendError = (res: Response, message: string, errorCode?: string, statusCode = 500) => {
    return res.status(statusCode).json({
        success: false,
        message,
        errorCode
    });
};
