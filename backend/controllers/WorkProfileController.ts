import { Response } from 'express';
import { WorkProfile } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, ErrorCode } from '../utils/AppError.js';

export const getWorkProfiles = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);
    const profiles = await WorkProfile.findAll({
        where: filter,
        order: [['name', 'ASC']]
    });
    return sendSuccess(res, profiles);
});

export const createWorkProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, description } = req.body as any;
    const clinicId = req.user?.clinicId;

    if (!clinicId) throw new AppError('Clinic ID missing', 403, ErrorCode.FORBIDDEN);
    if (!name) throw new AppError('Name is required', 400, ErrorCode.BAD_REQUEST);

    // Check if profile with same name already exists for this clinic
    const existing = await WorkProfile.findOne({
        where: { name, clinicId }
    });

    if (existing) {
        return sendSuccess(res, existing, 200); // Return existing instead of error to simplify frontend
    }

    const profile = await WorkProfile.create({
        clinicId: clinicId!,
        name,
        description
    });

    return sendSuccess(res, profile, 201);
});
