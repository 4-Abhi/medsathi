import { Response } from 'express';
import { Clinic, User, Staff } from '../models/index.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op } from 'sequelize';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ClinicService } from '../services/ClinicService.js';

export const getClinics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
        page = 1,
        limit = 10,
        search,
        plan,
        subscriptionStatus,
        isActive
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    const where: any = {};

    if (search) {
        where.name = { [Op.like]: `%${search}%` };
    }

    if (plan) {
        where.plan = plan;
    }

    if (subscriptionStatus) {
        where.subscriptionStatus = subscriptionStatus;
    }

    if (isActive !== undefined) {
        where.isActive = isActive === 'true';
    }

    const { count, rows: clinics } = await Clinic.findAndCountAll({
        where,
        attributes: ['id', 'name', 'plan', 'subscriptionStatus', 'isActive', 'createdAt'],
        include: [{
            model: User,
            attributes: ['id', 'name', 'email'],
            where: { role: 'CLINIC_ADMIN' },
            limit: 1
        }],
        limit: limitNum,
        offset,
        order: [['createdAt', 'DESC']]
    });

    return sendSuccess(res, {
        clinics,
        pagination: {
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            limit: limitNum
        }
    });
});

export const getClinicById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const clinic = await Clinic.findByPk(id as string, {
        include: [
            { model: User, attributes: ['id', 'username', 'role', 'isActive', 'lastLogin'] },
            { model: Staff, attributes: ['id', 'name', 'workProfile', 'isPrimaryAdmin'] }
        ]
    });
    if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);
    return sendSuccess(res, clinic);
});

export const createClinic = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await ClinicService.createClinicWithAdmin(req.body);
    return sendSuccess(res, {
        message: 'Clinic created successfully',
        data: result
    }, 201);
});

export const updateClinicStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { isActive } = req.body;

    const clinic = await Clinic.findByPk(id as string);
    if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);

    await clinic.update({ isActive });
    return sendSuccess(res, { message: `Clinic ${isActive ? 'activated' : 'deactivated'}` });
});

export const updateClinic = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { name, email, phone, address, plan, maxPortalUsers } = req.body as any;

    const clinic = await Clinic.findByPk(id as string);
    if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);

    await clinic.update({
        name,
        email,
        phone,
        address,
        plan,
        maxPortalUsers
    });

    return sendSuccess(res, clinic);
});

export const getClinicBilling = asyncHandler(async (req: AuthRequest, res: Response) => {
    // Stub for now, can be expanded to fetch real billing history
    return sendSuccess(res, {
        message: 'Billing history feature coming soon',
        history: []
    });
});

export const recordClinicPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
    // Stub for now
    return sendSuccess(res, {
        message: 'Payment recorded (stub)'
    });
});
