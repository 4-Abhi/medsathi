import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffService } from '../../services/staffService';
import { StaffFilters } from '../../types/staff.types';
import { queryKeys } from '../../api/queryKeys';
import toast from 'react-hot-toast';

export const useStaff = (filters: StaffFilters) => {
    return useQuery({
        queryKey: [...queryKeys.staff.all, filters],
        queryFn: () => staffService.getStaff(filters),
        placeholderData: (previousData) => previousData
    });
};

export const useCreateStaff = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: staffService.createStaff,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
            toast.success('Staff member added successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to add staff');
        }
    });
};

export const useUpdateStaffStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status, reason }: { id: string, status: string, reason?: string }) =>
            staffService.updateStaffStatus(id, status, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
            toast.success('Staff status updated');
        }
    });
};

export const useUpdateStaff = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string, data: any }) =>
            staffService.updateStaff(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
            toast.success('Staff details updated');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to update staff');
        }
    });
};

export const useGrantPortalAccess = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, details }: { id: string, details: any }) =>
            staffService.grantPortalAccess(id, details),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
            toast.success('Portal access granted');
        },
        onError: (error: any) => {
            if (error.response?.data?.errorCode === 'PORTAL_LIMIT_REACHED') {
                toast.error('Limit reached! Upgrade your plan to add more users.');
            } else {
                toast.error(error.response?.data?.message || 'Failed to grant access');
            }
        }
    });
};

export const useRevokePortalAccess = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: staffService.revokePortalAccess,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
            toast.success('Portal access revoked');
        }
    });
};

export const useStaffActivityLogs = (id: string, page = 1) => {
    return useQuery({
        queryKey: [...queryKeys.staff.all, id, 'logs', page],
        queryFn: () => staffService.getActivityLogs(id, page),
        enabled: !!id
    });
};

export const useStaffCategories = () => {
    return useQuery({
        queryKey: queryKeys.staff.categories,
        queryFn: staffService.getStaffCategories
    });
};

export const useCreateStaffCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: staffService.createStaffCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.categories });
            toast.success('Category created successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to create category');
        }
    });
};

export const useDeleteStaffCategory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: staffService.deleteStaffCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.staff.categories });
            toast.success('Category deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.error || 'Failed to delete category');
        }
    });
};
export const useDoctors = () => {
    return useQuery({
        queryKey: [...queryKeys.staff.all, 'doctors'],
        queryFn: staffService.getDoctors
    });
};
