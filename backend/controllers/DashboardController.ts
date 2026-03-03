import { Response } from 'express';
import { Appointment, Patient, Invoice } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op, fn, col } from 'sequelize';
import { asyncHandler } from '../utils/asyncHandler.js';
import dayjs from 'dayjs';

export const getDashboardData = asyncHandler(async (req: AuthRequest, res: Response) => {
    const filter = getClinicFilter(req);
    const user = req.user;
    const now = dayjs();
    const todayStr = now.format('YYYY-MM-DD');
    const currentTimeStr = now.format('HH:mm:ss');

    // Base queries depend on role
    const isDoctor = user?.role === 'DOCTOR';
    const isAdmin = user?.role === 'CLINIC_ADMIN';
    const isReceptionist = user?.role === 'RECEPTIONIST';

    const dashboardData: any = {};

    // 1. Core Appointment Counts (Standard for all)
    const appointmentFilter: any = { ...filter, appointmentDate: todayStr };
    if (isDoctor) appointmentFilter.doctorId = user?.userId;

    dashboardData.todayAppointmentsCount = await Appointment.count({ where: appointmentFilter });
    dashboardData.completedTodayCount = await Appointment.count({
        where: { ...appointmentFilter, status: 'COMPLETED' }
    });
    dashboardData.pendingTodayCount = await Appointment.count({
        where: { ...appointmentFilter, status: 'SCHEDULED' }
    });
    dashboardData.cancelledTodayCount = await Appointment.count({
        where: { ...appointmentFilter, status: 'CANCELLED' }
    });
    dashboardData.noShowTodayCount = await Appointment.count({
        where: { ...appointmentFilter, status: 'NO_SHOW' }
    });

    // 2. Overdue Appointments
    dashboardData.overdueCount = await Appointment.count({
        where: {
            ...appointmentFilter,
            status: 'SCHEDULED',
            appointmentTime: { [Op.lt]: currentTimeStr }
        }
    });

    // 3. Today's Appointments List (Timeline View)
    dashboardData.todayAppointments = await Appointment.findAll({
        where: appointmentFilter,
        include: [
            { model: Patient, attributes: ['id', 'name', 'phone'] },
            { model: Invoice, attributes: ['id', 'status', 'totalAmount', 'paidAmount'] }
        ],
        order: [['appointmentTime', 'ASC']]
    });

    // 4. Role-Specific Data
    if (isAdmin || isReceptionist) {
        // Total Patients (Clinic-wide)
        dashboardData.totalPatients = await Patient.count({ where: { ...filter } });

        // Reminder Stats
        const reminderStats = await Appointment.findAll({
            attributes: [
                'reminderStatus',
                [fn('COUNT', col('id')), 'count']
            ],
            where: { ...filter, appointmentDate: todayStr, shouldRemind: true },
            group: ['reminderStatus']
        });

        const stats: any = { scheduled: 0, sent: 0, failed: 0, disabled: 0 };
        reminderStats.forEach((s: any) => {
            stats[s.reminderStatus] = parseInt(s.get('count'));
        });
        dashboardData.reminderStats = stats;

        // Doctor Load Summary
        dashboardData.doctorLoadSummary = await Appointment.findAll({
            attributes: [
                'doctorName',
                'doctorId',
                [fn('COUNT', col('id')), 'count']
            ],
            where: { ...filter, appointmentDate: todayStr },
            group: ['doctorName', 'doctorId'],
            order: [[fn('COUNT', col('id')), 'DESC']]
        });
    }

    if (isAdmin) {
        // Revenue calculations
        const thisWeekStart = now.startOf('week').format('YYYY-MM-DD');
        const lastWeekStart = now.subtract(1, 'week').startOf('week').format('YYYY-MM-DD');
        const lastWeekEnd = now.subtract(1, 'week').endOf('week').format('YYYY-MM-DD');

        const thisMonthStart = now.startOf('month').format('YYYY-MM-DD');
        const lastMonthStart = now.subtract(1, 'month').startOf('month').format('YYYY-MM-DD');
        const lastMonthEnd = now.subtract(1, 'month').endOf('month').format('YYYY-MM-DD');

        // Today Revenue
        const todayRev = await Invoice.sum('paidAmount', {
            where: {
                ...filter,
                createdAt: {
                    [Op.gte]: dayjs(todayStr).startOf('day').toDate(),
                    [Op.lte]: dayjs(todayStr).endOf('day').toDate()
                }
            }
        });
        dashboardData.todayRevenue = todayRev || 0;

        // This Week Revenue
        const thisWeekRev = await Invoice.sum('paidAmount', {
            where: {
                ...filter,
                createdAt: { [Op.gte]: dayjs(thisWeekStart).toDate() }
            }
        });
        dashboardData.weekRevenue = thisWeekRev || 0;

        // Last Week Revenue
        const lastWeekRev = await Invoice.sum('paidAmount', {
            where: {
                ...filter,
                createdAt: { [Op.between]: [dayjs(lastWeekStart).toDate(), dayjs(lastWeekEnd).endOf('day').toDate()] }
            }
        });

        // This Month Revenue
        const thisMonthRev = await Invoice.sum('paidAmount', {
            where: {
                ...filter,
                createdAt: { [Op.gte]: dayjs(thisMonthStart).toDate() }
            }
        });
        dashboardData.monthRevenue = thisMonthRev || 0;

        // Last Month Revenue
        const lastMonthRev = await Invoice.sum('paidAmount', {
            where: {
                ...filter,
                createdAt: { [Op.between]: [dayjs(lastMonthStart).toDate(), dayjs(lastMonthEnd).endOf('day').toDate()] }
            }
        });

        // Calculate Comparison Percentages
        const calculatePercent = (current: number, previous: number) => {
            if (!previous || previous === 0) return current > 0 ? 100 : 0;
            return Math.round(((current - previous) / previous) * 100);
        };

        dashboardData.revenueComparisonWeekPercent = calculatePercent(dashboardData.weekRevenue, lastWeekRev || 0);
        dashboardData.revenueComparisonMonthPercent = calculatePercent(dashboardData.monthRevenue, lastMonthRev || 0);
    }

    if (isDoctor) {
        dashboardData.doctorAppointmentsTodayCount = dashboardData.todayAppointmentsCount;
        dashboardData.doctorAppointments = dashboardData.todayAppointments;
    }

    return sendSuccess(res, dashboardData);
});
