import { Response } from 'express';
import { ClinicSetting, Clinic } from '../models/index.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const clinicId = req.user?.clinicId;
    if (!clinicId) throw new AppError('Clinic identification missing from request', 403, ErrorCode.FORBIDDEN);

    let settings = await ClinicSetting.findOne({ where: { clinicId } });
    if (!settings) {
        settings = await ClinicSetting.create({ clinicId });
    }

    const clinic = await Clinic.findByPk(clinicId);
    if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);

    // Profile data expected by frontend (clinicName vs name)
    const profile = {
        clinicName: clinic.name,
        phone: clinic.phone,
        address: clinic.address || settings.address
    };

    return sendSuccess(res, { settings, profile });
});

export const updateSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const clinicId = req.user?.clinicId;
    if (!clinicId) throw new AppError('Clinic identification missing from request', 403, ErrorCode.FORBIDDEN);

    const { profile, settings: settingsData } = req.body;

    if (profile) {
        const updateData: any = {};
        if (profile.clinicName) updateData.name = profile.clinicName;
        if (profile.phone) updateData.phone = profile.phone;
        if (profile.address) updateData.address = profile.address;

        if (Object.keys(updateData).length > 0) {
            await Clinic.update(updateData, { where: { id: clinicId } });
        }
    }

    if (settingsData) {
        // Also update settings address for redundancy support if requested by frontend
        await ClinicSetting.update(settingsData, { where: { clinicId } });
    }

    return sendSuccess(res, { message: 'Settings updated successfully' });
});
