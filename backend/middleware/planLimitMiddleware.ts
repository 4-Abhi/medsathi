import { Response, NextFunction } from 'express';
import { Clinic, User } from '../models/index.js';
import { AuthRequest } from '../types.js';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const checkPortalLimit = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Super admins bypass limit check
    if (req.user?.role === 'SUPER_ADMIN') {
        return next();
    }

    const clinicId = req.user?.clinicId;
    console.log('[DEBUG] checkPortalLimit - User:', req.user);
    if (!clinicId) {
        throw new AppError('Clinic ID missing from request', 403, ErrorCode.FORBIDDEN);
    }

    const clinic = await Clinic.findByPk(clinicId);
    if (!clinic) {
        throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);
    }

    // Unlimited for ENTERPRISE (-1)
    if (clinic.maxPortalUsers === -1) {
        return next();
    }

    const currentPortalUsers = await User.count({
        where: { clinicId, isActive: true }
    });

    if (currentPortalUsers >= clinic.maxPortalUsers) {
        throw new AppError('Portal user limit reached for your current plan', 402, ErrorCode.PORTAL_LIMIT_REACHED);
    }

    next();
});
