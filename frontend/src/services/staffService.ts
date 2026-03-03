import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import {
    StaffResponse,
    StaffFilters,
    StaffMember,
    PortalUser,
    ActivityLogsResponse,
    StaffCategory
} from '../types/staff.types';

export const staffService = {
    getStaff: async (filters: StaffFilters): Promise<StaffResponse> => {
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.role && filters.role !== 'All') params.append('role', filters.role);
        if (filters.status && filters.status !== 'All') params.append('status', filters.status);
        if (filters.hasPortalAccess !== undefined) params.append('hasPortalAccess', String(filters.hasPortalAccess));
        if (filters.portalRole) params.append('portalRole', filters.portalRole);

        const response = await axiosInstance.get<{ success: boolean; data: StaffResponse }>(`${apiPaths.staff.base}?${params.toString()}`);
        return response.data.data;
    },

    createStaff: async (data: any): Promise<{ staff: StaffMember; portalUser?: PortalUser }> => {
        const response = await axiosInstance.post<{ success: boolean; data: { staff: StaffMember; portalUser?: PortalUser } }>(apiPaths.staff.base, data);
        return response.data.data;
    },

    updateStaffStatus: async (id: string, status: string, reason?: string): Promise<StaffMember> => {
        const response = await axiosInstance.patch<{ success: boolean; data: StaffMember }>(`${apiPaths.staff.base}/${id}/status`, { status, reason });
        return response.data.data;
    },

    updateStaff: async (id: string, data: any): Promise<StaffMember> => {
        const response = await axiosInstance.put<{ success: boolean; data: StaffMember }>(`${apiPaths.staff.base}/${id}`, data);
        return response.data.data;
    },

    grantPortalAccess: async (id: string, details: any): Promise<PortalUser> => {
        const response = await axiosInstance.post<{ success: boolean; data: PortalUser }>(`${apiPaths.staff.base}/${id}/portal-access`, details);
        return response.data.data;
    },

    revokePortalAccess: async (id: string): Promise<void> => {
        await axiosInstance.delete(`${apiPaths.staff.base}/${id}/portal-access`);
    },

    resetPassword: async (id: string, details: any): Promise<void> => {
        await axiosInstance.post(`${apiPaths.staff.base}/${id}/reset-password`, details);
    },

    getActivityLogs: async (id: string, page = 1): Promise<ActivityLogsResponse> => {
        const response = await axiosInstance.get<{ success: boolean; data: ActivityLogsResponse }>(
            `${apiPaths.staff.base}/${id}/activity-logs?page=${page}`
        );
        return response.data.data;
    },

    getStaffCategories: async (): Promise<StaffCategory[]> => {
        const response = await axiosInstance.get<StaffCategory[]>(apiPaths.staffCategories.base);
        return response.data;
    },

    createStaffCategory: async (data: Partial<StaffCategory>): Promise<StaffCategory> => {
        const response = await axiosInstance.post<StaffCategory>(apiPaths.staffCategories.base, data);
        return response.data;
    },

    updateStaffCategory: async (id: string, data: Partial<StaffCategory>): Promise<StaffCategory> => {
        const response = await axiosInstance.put<StaffCategory>(apiPaths.staffCategories.detail(id), data);
        return response.data;
    },

    deleteStaffCategory: async (id: string): Promise<void> => {
        await axiosInstance.delete(apiPaths.staffCategories.detail(id));
    },

    getDoctors: async (): Promise<StaffMember[]> => {
        const response = await axiosInstance.get<{ success: boolean; data: StaffMember[] }>(apiPaths.staff.doctors);
        return response.data.data;
    }
};
