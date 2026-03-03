import sequelize from '../config/database.js';
import { Clinic, User, ClinicSetting, Staff, Subscription, StaffCategory } from '../models/index.js';
import { AppError, ErrorCode } from '../utils/AppError.js';

export class ClinicService {
    /**
     * Creates a new clinic and its first admin user atomically.
     */
    static async createClinicWithAdmin(data: {
        clinicName: string;
        clinicEmail: string;
        clinicPhone: string;
        clinicAddress: string;
        plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
        adminName: string;
        adminEmail: string;
        adminPassword: string;
    }) {
        const {
            clinicName,
            clinicEmail,
            clinicPhone,
            clinicAddress,
            plan,
            adminName,
            adminEmail,
            adminPassword
        } = data;

        // 1. Validation
        if (!clinicName || !clinicEmail || !adminEmail || !adminPassword) {
            throw new AppError('Missing required fields for clinic/admin creation', 400, ErrorCode.VALIDATION_ERROR);
        }

        // 2. Check for existing clinics/users
        const [existingClinicEmail, existingClinicName, existingClinicPhone, existingStaff] = await Promise.all([
            Clinic.findOne({ where: { email: clinicEmail } }),
            Clinic.findOne({ where: { name: clinicName } }),
            Clinic.findOne({ where: { phone: clinicPhone } }),
            Staff.findOne({ where: { email: adminEmail } })
        ]);

        if (existingClinicEmail) throw new AppError('Clinic with this email already exists', 409, ErrorCode.VALIDATION_ERROR);
        if (existingClinicName) throw new AppError('Clinic with this name already exists', 409, ErrorCode.VALIDATION_ERROR);
        if (existingClinicPhone) throw new AppError('Clinic with this phone number already exists', 409, ErrorCode.VALIDATION_ERROR);
        if (existingStaff) throw new AppError('Staff with this email already exists', 409, ErrorCode.VALIDATION_ERROR);

        // 3. Start Transaction
        const transaction = await sequelize.transaction();

        try {
            // Create Clinic
            const maxPortalUsers = plan === 'BASIC' ? 2 : plan === 'PROFESSIONAL' ? 5 : -1;
            const clinic = await Clinic.create({
                name: clinicName,
                email: clinicEmail,
                phone: clinicPhone,
                address: clinicAddress,
                plan: plan || 'BASIC',
                maxPortalUsers,
                subscriptionStatus: 'trial',
                isActive: true
            }, { transaction });

            // Create default 'Admin' category for the clinic
            const adminCategory = await StaffCategory.create({
                clinicId: clinic.id,
                name: 'Administrator',
                description: 'Clinic Administrator with full access',
                defaultPortalRole: 'RECEPTIONIST', // Default portal role
                isSystem: true
            }, { transaction });

            // Create initial Staff record for the Admin
            const staff = await Staff.create({
                clinicId: clinic.id,
                name: adminName,
                staffCategoryId: adminCategory.id,
                phone: clinicPhone, // Use clinic phone as default
                email: adminEmail,
                shift: 'FULL_DAY',
                status: 'ACTIVE',
                isPrimaryAdmin: true
            }, { transaction });

            // Link primaryAdminId to Clinic
            await clinic.update({ primaryAdminId: staff.id }, { transaction });

            // Create Subscription
            const startDate = new Date();
            const endDate = new Date();
            endDate.setMonth(endDate.getMonth() + 1);

            await Subscription.create({
                clinicId: clinic.id,
                plan: plan || 'BASIC',
                maxPortalUsers,
                price: plan === 'BASIC' ? 500 : plan === 'PROFESSIONAL' ? 1000 : 1500,
                status: 'ACTIVE',
                currentPeriodStart: startDate,
                currentPeriodEnd: endDate
            }, { transaction });

            // Create ClinicAdmin User
            // Deriving username from email prefix
            const baseUsername = adminEmail.split('@')[0];
            const username = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;

            const admin = await User.create({
                staffId: staff.id,
                username,
                passwordHash: adminPassword,
                role: 'CLINIC_ADMIN',
                clinicId: clinic.id,
                isActive: true,
                passwordResetRequired: false,
                passwordVersion: 1
            }, { transaction });

            // Create default settings for the clinic
            await ClinicSetting.create({
                clinicId: clinic.id
            }, { transaction });

            // Commit Transaction
            await transaction.commit();

            return {
                clinicId: clinic.id,
                adminId: admin.id,
                staffId: staff.id,
                username: admin.username
            };
        } catch (error: any) {
            // Rollback on any failure
            await transaction.rollback();
            throw error;
        }
    }
}
