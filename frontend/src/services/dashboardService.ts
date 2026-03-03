import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';

export interface DashboardStats {
    // Shared
    todayAppointmentsCount: number;
    completedTodayCount: number;
    pendingTodayCount: number;
    cancelledTodayCount: number;
    noShowTodayCount: number;
    overdueCount: number;
    todayAppointments: any[];
    reminderStats: {
        scheduled: number;
        sent: number;
        failed: number;
        disabled: number;
    };

    // Admin/Receptionist only
    totalPatients?: number;
    doctorLoadSummary?: { doctorName: string; doctorId: string; count: number }[];

    // Admin only
    todayRevenue?: number;
    weekRevenue?: number;
    monthRevenue?: number;
    revenueComparisonWeekPercent?: number;
    revenueComparisonMonthPercent?: number;

    // Doctor only
    doctorAppointmentsTodayCount?: number;
    doctorAppointments?: any[];
}

export const dashboardService = {
    getStats: async () => {
        const response = await axiosInstance.get<{ success: boolean; data: DashboardStats }>(apiPaths.dashboard.base);
        return response.data.data;
    },
};
