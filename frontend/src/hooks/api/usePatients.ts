import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientService } from '../../services/patientService';
import { queryKeys } from '../../api/queryKeys';
import { Patient } from '../../types';

export const usePatients = (params?: { search?: string; gender?: string; hasHistory?: string }) => {
    return useQuery({
        queryKey: [...queryKeys.patients.all, params],
        queryFn: () => patientService.getPatients(params),
        staleTime: 1 * 60 * 1000, // 1 minute
    });
};

export const useUpdatePatient = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Patient> }) =>
            patientService.updatePatient(id, data),
        onMutate: async (newPatient) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.patients.all });
            const previousPatients = queryClient.getQueryData<Patient[]>(queryKeys.patients.all);

            if (previousPatients) {
                queryClient.setQueryData<Patient[]>(queryKeys.patients.all, (old) =>
                    old?.map(p => p.id === newPatient.id ? { ...p, ...newPatient.data } : p)
                );
            }

            return { previousPatients };
        },
        onError: (err, newPatient, context) => {
            if (context?.previousPatients) {
                queryClient.setQueryData(queryKeys.patients.all, context.previousPatients);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
        },
    });
};
export const usePatient = (id: string | null) => {
    return useQuery({
        queryKey: [...queryKeys.patients.all, id],
        queryFn: () => id ? patientService.getPatient(id) : null,
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
    });
};
