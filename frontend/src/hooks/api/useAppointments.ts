import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentService } from '../../services/appointmentService';
import { queryKeys } from '../../api/queryKeys';
import toast from 'react-hot-toast';

export const useAppointments = () => {
    return useQuery({
        queryKey: queryKeys.appointments.all,
        queryFn: appointmentService.getAppointments,
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
};

export const useCreateAppointment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: appointmentService.createAppointment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
            queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
            toast.success('Appointment scheduled successfully');
        },
        onError: (error: any) => {
            if (error.response?.data?.errorCode === 'TIME_SLOT_ALREADY_BOOKED') {
                toast.error('This time slot is already booked.');
            } else {
                toast.error(error.response?.data?.message || 'Failed to schedule appointment');
            }
        }
    });
};

export const useRescheduleAppointment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, date, time }: { id: string; date: string; time: string }) =>
            appointmentService.rescheduleAppointment(id, date, time),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
        },
    });
};

export const useUpdateAppointmentStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status, cancellationReason }: { id: string; status: string; cancellationReason?: string }) =>
            appointmentService.updateAppointmentStatus(id, status, cancellationReason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
        },
    });
};



