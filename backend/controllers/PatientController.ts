import { Response } from 'express';
import { Patient, User, Appointment } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op } from 'sequelize';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPatients = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);
    const {
        page = 1,
        limit = 10,
        search,
        gender,
        hasHistory
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    const where: any = { ...filter };

    if (search) {
        where[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } }
        ];
    }

    if (gender) {
        where.gender = gender;
    }

    if (hasHistory === 'true') {
        where.history = { [Op.not]: null };
    } else if (hasHistory === 'false') {
        where.history = null;
    }

    const { count, rows: patients } = await Patient.findAndCountAll({
        where,
        limit: limitNum,
        offset,
        order: [['name', 'ASC']]
    });

    return sendSuccess(res, {
        patients,
        pagination: {
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            limit: limitNum
        }
    });
});

export const createPatient = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, phone, email, age, gender, history } = req.body;
    const clinicId = req.user?.clinicId;
    const userId = req.user?.userId;

    if (!clinicId || !userId) {
        throw new AppError('Authentication data missing from request', 403, ErrorCode.FORBIDDEN);
    }

    // Verify user exists to prevent FK constraint failures
    const activeUser = await User.findByPk(userId);
    if (!activeUser) {
        throw new AppError('Your session is invalid. Please log out and log in again.', 401, ErrorCode.UNAUTHORIZED);
    }

    const patient = await Patient.create({
        name,
        phone,
        email,
        age,
        gender,
        history,
        clinicId,
        createdBy: userId
    });

    return sendSuccess(res, patient, 201);
});

export const updatePatient = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { name, phone, age, gender, history } = req.body;
    const filter = getClinicFilter(req);

    const patient = await Patient.findOne({ where: { id, ...filter } });
    if (!patient) throw new AppError('Patient not found', 404, ErrorCode.NOT_FOUND);

    await patient.update({ name, phone, age, gender, history });
    return sendSuccess(res, patient);
});

export const getPatient = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const filter = getClinicFilter(req);
    const patient = await Patient.findOne({
        where: { id, ...filter },
        include: [{
            model: Appointment,
            as: 'Appointments',
            limit: 50,
            order: [['appointmentDate', 'DESC'], ['appointmentTime', 'DESC']]
        }]
    });
    if (!patient) throw new AppError('Patient not found', 404, ErrorCode.NOT_FOUND);
    return sendSuccess(res, patient);
});

export const searchPatientByPhone = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { phone } = req.query;
    const filter = getClinicFilter(req);

    if (!phone) {
        throw new AppError('Phone number is required', 400, ErrorCode.BAD_REQUEST);
    }

    const patient = await Patient.findOne({
        where: {
            ...filter,
            phone: phone as string
        },
        attributes: ['id', 'name', 'phone']
    });

    return sendSuccess(res, { patient });
});
