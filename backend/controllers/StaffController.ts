import { Response } from 'express';
import { Staff, User, Clinic, StaffCategory } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op } from 'sequelize';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import bcrypt from 'bcryptjs';
import { logActivity } from '../utils/activityLogger.js';

export const getStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);
    const {
        role,
        hasPortalAccess,
        status,
        search,
        portalRole,
        page = 1,
        limit = 10
    } = req.query as any;

    const offset = (page - 1) * limit;

    const where: any = { ...filter };

    // ... (rest of the where logic remains same)
    if (status && status !== 'All') {
        where.status = status;
    }

    if (role && role !== 'All') {
        where.staffCategoryId = role;
    }

    if (search) {
        where[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } }
        ];
    }

    const include: any[] = [{
        model: User,
        as: 'User',
        attributes: ['id', 'username', 'role', 'isActive', 'lastLogin'],
        required: hasPortalAccess === 'true'
    }];

    if (portalRole) {
        include.push({
            model: StaffCategory,
            as: 'StaffCategory',
            attributes: ['id', 'name', 'defaultPortalRole'],
            where: { defaultPortalRole: portalRole },
            required: true
        });
    } else {
        include.push({
            model: StaffCategory,
            as: 'StaffCategory',
            attributes: ['id', 'name', 'defaultPortalRole'],
            required: false
        });
    }

    const { count, rows: staff } = await Staff.findAndCountAll({
        where,
        include,
        order: [['name', 'ASC']],
        limit: parseInt(limit),
        offset: parseInt(offset as any)
    });

    // Get stats
    const clinic = await Clinic.findByPk(req.user?.clinicId as string);
    const totalStaff = await Staff.count({ where: filter });
    const staffWithCategories = await Staff.findAll({
        where: filter,
        include: [{ model: StaffCategory, attributes: ['defaultPortalRole'] }]
    });

    const doctors = staffWithCategories.filter(s => (s as any).StaffCategory?.defaultPortalRole === 'DOCTOR').length;
    const receptionists = staffWithCategories.filter(s => (s as any).StaffCategory?.defaultPortalRole === 'RECEPTIONIST').length;
    const activePortalUsers = await User.count({ where: { ...filter, isActive: true } });

    return sendSuccess(res, {
        staff,
        pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / parseInt(limit))
        },
        subscription: {
            plan: clinic?.plan,
            maxPortalUsers: clinic?.maxPortalUsers,
            currentPortalUsers: activePortalUsers
        },
        stats: {
            total: totalStaff,
            doctors,
            receptionists,
            activePortalUsers
        }
    });
});

export const getStaffById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const filter = getClinicFilter(req);
    const staff = await Staff.findOne({
        where: { id, ...filter },
        include: [{
            model: User,
            as: 'User',
            attributes: ['id', 'username', 'role', 'isActive', 'lastLogin']
        }]
    });
    if (!staff) throw new AppError('Staff not found', 404, ErrorCode.NOT_FOUND);
    return sendSuccess(res, staff);
});

export const createStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
        name,
        staffCategoryId,
        phone,
        email,
        shift,
        specialization,
        grantPortalAccess,
        portalDetails
    } = req.body as any;

    const clinicId = req.user?.clinicId;
    if (!clinicId) throw new AppError('Clinic ID missing', 403, ErrorCode.FORBIDDEN);

    // Validate phone uniqueness
    const existingStaff = await Staff.findOne({ where: { phone, clinicId } });
    if (existingStaff) throw new AppError('Staff with this phone number already exists', 400, ErrorCode.BAD_REQUEST);

    let portalUser: any = null;
    if (grantPortalAccess && portalDetails) {
        // Enforce Portal User Limit
        const clinic = await Clinic.findByPk(clinicId);
        if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);

        const activePortalUsers = await User.count({ where: { clinicId, isActive: true } });
        if (clinic.maxPortalUsers !== -1 && activePortalUsers >= clinic.maxPortalUsers) {
            throw new AppError(`Portal user limit reached (${clinic.maxPortalUsers}). Upgrade plan to add more.`, 400, ErrorCode.BAD_REQUEST);
        }

        const { username, password, role } = portalDetails;

        // Fetch category for validation and default role
        const category = await StaffCategory.findByPk(staffCategoryId);
        if (!category) throw new AppError('Invalid staff category', 400, ErrorCode.BAD_REQUEST);

        // Validation: specialization required for Doctors, must be null for others
        if (category.defaultPortalRole === 'DOCTOR') {
            if (!specialization) throw new AppError('Specialization is required for doctors', 400, ErrorCode.BAD_REQUEST);
        } else {
            if (specialization) throw new AppError('Specialization must be null for non-doctor staff', 400, ErrorCode.BAD_REQUEST);
        }

        // Auto-map role if not provided or to ensure defaults
        let finalRole = role || category.defaultPortalRole || 'RECEPTIONIST';

        // Check username uniqueness
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) throw new AppError('Username already taken', 400, ErrorCode.BAD_REQUEST);

        const staff = await Staff.create({
            clinicId,
            name,
            staffCategoryId,
            phone,
            email,
            shift: shift || 'FULL_DAY',
            specialization: specialization || null,
            status: 'ACTIVE'
        });

        const hashedPassword = await bcrypt.hash(password, 10);
        portalUser = await User.create({
            clinicId,
            staffId: staff.id,
            username,
            passwordHash: hashedPassword,
            role: finalRole,
            isActive: true,
            passwordResetRequired: true,
            passwordVersion: 1
        });

        await logActivity({
            portalUserId: req.user?.userId as string,
            action: 'PORTAL_ACCESS_GRANTED',
            entityType: 'Staff',
            entityId: staff.id,
            details: { username, role: finalRole }
        });

        return sendSuccess(res, { staff, portalUser }, 201);
    }

    // Non-portal staff case
    const category = await StaffCategory.findByPk(staffCategoryId);
    if (!category) throw new AppError('Invalid staff category', 400, ErrorCode.BAD_REQUEST);

    // Validation: specialization required for Doctors, must be null for others
    if (category.defaultPortalRole === 'DOCTOR') {
        if (!specialization) throw new AppError('Specialization is required for doctors', 400, ErrorCode.BAD_REQUEST);
    } else {
        if (specialization) throw new AppError('Specialization must be null for non-doctor staff', 400, ErrorCode.BAD_REQUEST);
    }

    const staff = await Staff.create({
        clinicId,
        name,
        staffCategoryId,
        phone,
        email,
        shift: shift || 'FULL_DAY',
        specialization: specialization || null,
        status: 'ACTIVE'
    });

    return sendSuccess(res, { staff, portalUser: null }, 201);
});

export const updateStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { name, staffCategoryId, phone, email, shift, specialization } = req.body as any;
    const filter = getClinicFilter(req);

    const staff = await Staff.findOne({ where: { id, ...filter } });
    if (!staff) throw new AppError('Staff not found', 404, ErrorCode.NOT_FOUND);

    // Validate category and specialization
    const category = await StaffCategory.findByPk(staffCategoryId);
    if (!category) throw new AppError('Invalid staff category', 400, ErrorCode.BAD_REQUEST);

    if (category.defaultPortalRole === 'DOCTOR') {
        if (!specialization) throw new AppError('Specialization is required for doctors', 400, ErrorCode.BAD_REQUEST);
    } else {
        if (specialization) throw new AppError('Specialization must be null for non-doctor staff', 400, ErrorCode.BAD_REQUEST);
    }

    // Update staff details
    await staff.update({
        name,
        staffCategoryId,
        phone,
        email,
        shift: shift || staff.shift,
        specialization: specialization || null
    });

    await logActivity({
        portalUserId: req.user?.userId as string,
        action: 'STAFF_UPDATED',
        entityType: 'Staff',
        entityId: id as string,
        details: { name, staffCategoryId, specialization }
    });

    return sendSuccess(res, staff);
});

export const updateStaffStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status, reason } = req.body as any;
    const filter = getClinicFilter(req);

    const staff = await Staff.findOne({ where: { id, ...filter } });
    if (!staff) throw new AppError('Staff not found', 404, ErrorCode.NOT_FOUND);

    await staff.update({
        status,
        deactivatedAt: (status === 'INACTIVE' ? new Date() : undefined) as any,
        deactivationReason: status === 'INACTIVE' ? (reason as string) : undefined
    });

    if (status === 'INACTIVE') {
        // Revoke portal access automatically if deactivated
        await User.update({ isActive: false }, { where: { staffId: id } });
    }

    await logActivity({
        portalUserId: req.user?.userId as string,
        action: `STAFF_STATUS_${status}`,
        entityType: 'Staff',
        entityId: id as string,
        details: { reason }
    });

    return sendSuccess(res, staff);
});

export const grantPortalAccess = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { username, password, role } = req.body as any;
    const filter = getClinicFilter(req);

    const staff = await Staff.findOne({ where: { id, ...filter } });
    if (!staff) throw new AppError('Staff not found', 404, ErrorCode.NOT_FOUND);

    const existingUser = await User.findOne({ where: { staffId: id as string } });
    if (existingUser) throw new AppError('Portal access already exists for this staff', 400, ErrorCode.BAD_REQUEST);

    // Enforce Portal User Limit
    const clinic = await Clinic.findByPk(staff.clinicId);
    if (!clinic) throw new AppError('Clinic not found', 404, ErrorCode.NOT_FOUND);

    const activePortalUsers = await User.count({ where: { clinicId: staff.clinicId, isActive: true } });
    if (clinic.maxPortalUsers !== -1 && activePortalUsers >= clinic.maxPortalUsers) {
        throw new AppError(`Portal user limit reached (${clinic.maxPortalUsers}). Upgrade plan to add more.`, 400, ErrorCode.BAD_REQUEST);
    }

    const usernameTaken = await User.findOne({ where: { username } });
    if (usernameTaken) throw new AppError('Username already taken', 400, ErrorCode.BAD_REQUEST);

    // Role mapping
    let finalRole = role;
    if (!finalRole) {
        const category = await StaffCategory.findByPk(staff.staffCategoryId);
        finalRole = category?.defaultPortalRole || 'RECEPTIONIST';
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const portalUser = await User.create({
        clinicId: staff.clinicId,
        staffId: staff.id,
        username,
        passwordHash: hashedPassword,
        role: finalRole as any,
        isActive: true,
        passwordResetRequired: true,
        passwordVersion: 1
    });

    await logActivity({
        portalUserId: req.user?.userId as string,
        action: 'PORTAL_ACCESS_GRANTED',
        entityType: 'Staff',
        entityId: staff.id as string,
        details: { username, role: finalRole }
    });

    return sendSuccess(res, portalUser);
});

export const revokePortalAccess = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const filter = getClinicFilter(req);

    const user = await User.findOne({ where: { staffId: id, ...filter } });
    if (!user) throw new AppError('Portal account not found', 404, ErrorCode.NOT_FOUND);

    await user.destroy();

    await logActivity({
        portalUserId: req.user?.userId as string,
        action: 'PORTAL_ACCESS_REVOKED',
        entityType: 'Staff',
        entityId: id as string
    });

    return sendSuccess(res, { message: 'Portal access revoked' });
});

export const resetPortalPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { password, forceReset } = req.body as any;
    const filter = getClinicFilter(req);

    const user = await User.findOne({ where: { staffId: id, ...filter } });
    if (!user) throw new AppError('Portal account not found', 404, ErrorCode.NOT_FOUND);

    const hashedPassword = await bcrypt.hash(password, 10);
    await user.update({
        passwordHash: hashedPassword,
        passwordResetRequired: forceReset !== undefined ? forceReset : true,
        passwordVersion: user.passwordVersion + 1
    });

    await logActivity({
        portalUserId: req.user?.userId as string,
        action: 'PASSWORD_RESET',
        entityType: 'Staff',
        entityId: id as string
    });

    return sendSuccess(res, { message: 'Password reset successfully' });
});
export const getDoctors = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);

    const doctors = await Staff.findAll({
        where: {
            ...filter,
            status: 'ACTIVE'
        },
        include: [{
            model: StaffCategory,
            as: 'StaffCategory',
            where: { defaultPortalRole: 'DOCTOR' },
            attributes: ['name']
        }],
        attributes: ['id', 'name', 'specialization'],
        order: [['name', 'ASC']]
    });

    return sendSuccess(res, doctors);
});
