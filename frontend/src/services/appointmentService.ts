import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import { Appointment } from '../types';

export const appointmentService = {
    getAppointments: async () => {
        const response = await axiosInstance.get<{ success: boolean; data: { appointments: Appointment[] } }>(apiPaths.appointments.base);
        return response.data.data.appointments || [];
    },
    createAppointment: async (data: any) => {
        const response = await axiosInstance.post<{ success: boolean; data: Appointment }>(apiPaths.appointments.base, data);
        return response.data.data;
    },
    rescheduleAppointment: async (id: string, date: string, time: string) => {
        const response = await axiosInstance.patch<{ success: boolean; data: Appointment }>(`${apiPaths.appointments.base}/${id}/reschedule`, { date, time });
        return response.data.data;
    },
    updateAppointmentStatus: async (id: string, status: string, cancellationReason?: string) => {
        const response = await axiosInstance.patch<{ success: boolean; data: Appointment }>(`${apiPaths.appointments.base}/${id}/status`, { status, cancellationReason });
        return response.data.data;
    },
};



