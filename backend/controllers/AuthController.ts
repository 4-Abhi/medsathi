import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { User, Staff } from '../models/index.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { username, password } = req.body;

    // Find user and include Staff details for name/email
    const user = await User.findOne({
        where: { username },
        include: [{ model: Staff, as: 'Staff' }]
    });

    if (!user || !user.isActive) {
        throw new AppError('Authentication failed: user not found or inactive', 401, ErrorCode.UNAUTHORIZED);
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
        throw new AppError('Authentication failed: invalid credentials', 401, ErrorCode.UNAUTHORIZED);
    }

    await user.update({ lastLogin: new Date() });

    // Invalidate old tokens by including passwordVersion
    const token = jwt.sign(
        {
            userId: user.id,
            clinicId: user.clinicId,
            role: user.role,
            v: user.passwordVersion
        },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '8h' }
    );

    await logActivity({
        portalUserId: user.id,
        action: 'LOGIN',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
    });

    return sendSuccess(res, {
        token,
        user: {
            id: user.id,
            username: user.username,
            name: (user as any).Staff?.name || 'User',
            role: user.role,
            clinicId: user.clinicId,
            passwordResetRequired: user.passwordResetRequired
        }
    });
});
