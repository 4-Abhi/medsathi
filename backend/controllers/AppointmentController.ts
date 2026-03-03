import { Response } from 'express';
import { Appointment, Patient, User, Staff, ClinicSetting, Invoice } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op } from 'sequelize';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import sequelize from '../config/database.js';

export const getAppointments = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);
    const {
        page = 1,
        limit = 10,
        search,
        doctorName,
        status,
        startDate,
        endDate
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    const where: any = { ...filter };

    if (doctorName) {
        where.doctorName = { [Op.like]: `%${doctorName}%` };
    }

    if (status) {
        where.status = status;
    }

    if (startDate || endDate) {
        where.appointmentDate = {};
        if (startDate) where.appointmentDate[Op.gte] = startDate;
        if (endDate) where.appointmentDate[Op.lte] = endDate;
    }

    const patientWhere: any = {};
    if (search) {
        patientWhere.name = { [Op.like]: `%${search}%` };
    }

    const { count, rows: appointments } = await Appointment.findAndCountAll({
        where,
        include: [
            {
                model: Patient,
                attributes: ['name', 'phone'],
                where: search ? patientWhere : undefined,
                required: search ? true : false
            },
            {
                model: Invoice,
                attributes: ['id', 'status', 'totalAmount', 'paidAmount']
            }
        ],
        limit: limitNum,
        offset,
        order: [['appointmentDate', 'ASC'], ['appointmentTime', 'ASC']]
    });

    return sendSuccess(res, {
        appointments,
        pagination: {
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            limit: limitNum
        }
    });
});

export const createAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
        patientName,
        phone,
        date,
        time,
        purpose,
        doctorName,
        doctorId,
        consultationFee,
        notes,
        shouldRemind,
        reminderMethod,
        reminderLeadTime
    } = req.body;

    const clinicId = req.user?.clinicId;
    const userId = req.user?.userId;

    if (!clinicId || !userId) {
        throw new AppError('Authentication data missing from request', 403, ErrorCode.FORBIDDEN);
    }

    // 1. Fetch Clinic Default Duration if duration not provided
    let finalDuration = req.body.duration;
    if (!finalDuration) {
        const settings = await ClinicSetting.findOne({ where: { clinicId } });
        finalDuration = settings?.defaultAppointmentDuration || 30;
    }

    // 2. Normalize startTime and calculate endTime
    const normalizedTime = time.length === 5 ? `${time}:00` : time;
    const [hours, mins] = normalizedTime.split(':').map(Number);
    const totalMins = hours * 60 + mins + finalDuration;
    const endH = Math.floor(totalMins / 60) % 24;
    const endM = totalMins % 60;
    const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:00`;

    // Use a transaction to ensure atomic check-and-create
    const appointment = await sequelize.transaction(async (t) => {
        // 3. Serialize by locking the doctor record
        if (doctorId) {
            await Staff.findOne({
                where: { id: doctorId, clinicId },
                transaction: t,
                lock: true
            });

            // 4. Overlap Conflict Validation
            // Logic: newStart < existingEnd AND newEnd > existingStart
            const conflict = await Appointment.findOne({
                where: {
                    clinicId,
                    doctorId,
                    appointmentDate: date,
                    status: { [Op.ne]: 'CANCELLED' },
                    [Op.and]: [
                        { appointmentTime: { [Op.lt]: endTime } },
                        { endTime: { [Op.gt]: normalizedTime } }
                    ]
                },
                transaction: t,
                lock: true
            });

            if (conflict) {
                throw new AppError('Time slot overlaps with another appointment.', 400, ErrorCode.BAD_REQUEST);
            }
        }

        // 5. Find or create patient
        let [patient] = await Patient.findOrCreate({
            where: { phone, clinicId },
            defaults: { name: patientName, phone, clinicId, createdBy: userId },
            transaction: t
        });

        // 6. Lock patient record to prevent overlapping appointments
        await Patient.findOne({
            where: { id: patient.id, clinicId },
            transaction: t,
            lock: true
        });

        const patientConflict = await Appointment.findOne({
            where: {
                clinicId,
                PatientId: patient.id,
                appointmentDate: date,
                status: { [Op.ne]: 'CANCELLED' },
                [Op.and]: [
                    { appointmentTime: { [Op.lt]: endTime } },
                    { endTime: { [Op.gt]: normalizedTime } }
                ]
            },
            transaction: t,
            lock: true
        });

        if (patientConflict) {
            throw new AppError('This patient already has an overlapping appointment.', 400, ErrorCode.BAD_REQUEST);
        }

        // 7. Create appointment
        return await Appointment.create({
            clinicId,
            doctorId,
            appointmentDate: date,
            appointmentTime: normalizedTime,
            endTime,
            duration: finalDuration,
            purpose,
            doctorName,
            consultationFee,
            notes,
            status: 'SCHEDULED',
            shouldRemind,
            reminderStatus: shouldRemind ? 'scheduled' : 'disabled',
            reminderMethod: reminderMethod || 'SMS',
            reminderLeadTime: reminderLeadTime || '24 hours before',
            UserId: userId,
            PatientId: patient.id,
            reminderSent: false
        }, { transaction: t });
    });

    return sendSuccess(res, appointment, 201);
});

export const updateAppointmentStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status, cancellationReason } = req.body;
    const filter = getClinicFilter(req);

    const appointment = await Appointment.findOne({ where: { id, ...filter } });
    if (!appointment) throw new AppError('Appointment not found', 404, ErrorCode.NOT_FOUND);

    // Transition Validation
    const oldStatus = appointment.status;
    const validTransitions: Record<string, string[]> = {
        'SCHEDULED': ['COMPLETED', 'CANCELLED', 'NO_SHOW'],
        'COMPLETED': [], // No transitions from COMPLETED
        'CANCELLED': [], // No transitions from CANCELLED
        'NO_SHOW': []     // No transitions from NO_SHOW
    };

    if (oldStatus !== status) {
        if (!validTransitions[oldStatus]?.includes(status)) {
            throw new AppError(`Invalid status transition from ${oldStatus} to ${status}`, 400, ErrorCode.BAD_REQUEST);
        }
    }

    const updateData: any = { status };

    // If cancelled, disable future reminders
    if (status === 'CANCELLED') {
        updateData.reminderStatus = 'disabled';
        updateData.reminderSent = false;
        if (cancellationReason) {
            updateData.cancellationReason = cancellationReason;
        }
    }

    await appointment.update(updateData);
    return sendSuccess(res, appointment);
});



export const rescheduleAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { date, time, duration } = req.body;
    const clinicId = req.user?.clinicId;

    if (!date || !time) {
        throw new AppError('Date and time are required for rescheduling', 400, ErrorCode.BAD_REQUEST);
    }

    const normalizedTime = time.length === 5 ? `${time}:00` : time;

    await sequelize.transaction(async (t) => {
        const appointment = await Appointment.findOne({
            where: { id, clinicId },
            transaction: t,
            lock: true
        });

        if (!appointment) throw new AppError('Appointment not found', 404, ErrorCode.NOT_FOUND);

        const finalDuration = duration || appointment.duration || 30;
        const [hours, mins] = normalizedTime.split(':').map(Number);
        const totalMins = hours * 60 + mins + finalDuration;
        const endH = Math.floor(totalMins / 60) % 24;
        const endM = totalMins % 60;
        const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:00`;

        // Verify doctor availability (if doctor assigned)
        if (appointment.doctorId) {
            // Lock doctor record
            await Staff.findOne({ where: { id: appointment.doctorId, clinicId }, transaction: t, lock: true });

            const doctorConflict = await Appointment.findOne({
                where: {
                    clinicId,
                    doctorId: appointment.doctorId,
                    appointmentDate: date,
                    status: { [Op.ne]: 'CANCELLED' },
                    id: { [Op.ne]: String(id) }, // Exclude current appointment
                    [Op.and]: [
                        { appointmentTime: { [Op.lt]: endTime } },
                        { endTime: { [Op.gt]: normalizedTime } }
                    ]
                },
                transaction: t
            });

            if (doctorConflict) {
                throw new AppError('Time slot overlaps with another appointment for this doctor.', 400, ErrorCode.BAD_REQUEST);
            }
        }

        // Verify patient availability
        if (appointment.PatientId) {
            // Lock patient record
            await Patient.findOne({ where: { id: appointment.PatientId, clinicId }, transaction: t, lock: true });

            const patientConflict = await Appointment.findOne({
                where: {
                    clinicId,
                    PatientId: appointment.PatientId,
                    appointmentDate: date,
                    status: { [Op.ne]: 'CANCELLED' },
                    id: { [Op.ne]: String(id) },
                    [Op.and]: [
                        { appointmentTime: { [Op.lt]: endTime } },
                        { endTime: { [Op.gt]: normalizedTime } }
                    ]
                },
                transaction: t
            });

            if (patientConflict) {
                throw new AppError('Time slot overlaps with another appointment for this patient.', 400, ErrorCode.BAD_REQUEST);
            }
        }

        await appointment.update({
            appointmentDate: date,
            appointmentTime: normalizedTime,
            endTime,
            duration: finalDuration,
            reminderStatus: appointment.shouldRemind ? 'scheduled' : 'disabled',
            reminderSent: false
        }, { transaction: t });
    });

    return sendSuccess(res, { message: 'Appointment rescheduled successfully' });
});

