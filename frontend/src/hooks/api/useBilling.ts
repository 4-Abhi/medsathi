import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { billingService } from '../../services/billingService';
import { queryKeys } from '../../api/queryKeys';

export const useInvoices = (params?: any) => {
    return useQuery({
        queryKey: [...queryKeys.billing.all, params],
        queryFn: () => billingService.getInvoices(params),
        staleTime: 2 * 60 * 1000,
    });
};

export const useInvoice = (id: string) => {
    return useQuery({
        queryKey: queryKeys.billing.detail(id),
        queryFn: () => billingService.getInvoice(id),
        enabled: !!id,
    });
};

export const useBillingStats = () => {
    return useQuery({
        queryKey: queryKeys.billing.stats,
        queryFn: billingService.getBillingStats,
        staleTime: 5 * 60 * 1000,
    });
};

export const useCreateInvoice = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: billingService.createInvoice,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.all });
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.stats });
        }
    });
};

export const useRecordPayment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => billingService.recordPayment(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.all });
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.stats });
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.detail(variables.id) });
        }
    });
};

export const useVoidInvoice = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => billingService.voidInvoice(id),
        onSuccess: (data, id) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.all });
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.stats });
            queryClient.invalidateQueries({ queryKey: queryKeys.billing.detail(id) });
        }
    });
};
