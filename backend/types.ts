import { Request } from 'express';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        clinicId?: string;
        role: string;
    };
}
