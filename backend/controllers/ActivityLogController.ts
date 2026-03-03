import { Response } from 'express';
import { ActivityLog, User } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, ErrorCode } from '../utils/AppError.js';

export const getActivityLogsByStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params; // Staff ID
    const { page = 1, limit = 20 } = req.query;
    const filter = getClinicFilter(req);

    // Find the portal user linked to this staff
    const user = await User.findOne({
        where: { staffId: id, ...filter }
    });

    if (!user) {
        return sendSuccess(res, { logs: [], pagination: { total: 0, totalPages: 0, currentPage: Number(page), limit: Number(limit) } });
    }

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows: logs } = await ActivityLog.findAndCountAll({
        where: { portalUserId: user.id },
        limit: limitNum,
        offset,
        order: [['timestamp', 'DESC']]
    });

    return sendSuccess(res, {
        logs,
        pagination: {
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            limit: limitNum
        }
    });
});
