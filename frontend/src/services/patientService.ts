import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import { Patient } from '../types';

export const patientService = {
    getPatients: async (params?: { search?: string; gender?: string; hasHistory?: string }) => {
        const queryParams = new URLSearchParams();
        if (params?.search) queryParams.append('search', params.search);
        if (params?.gender) queryParams.append('gender', params.gender);
        if (params?.hasHistory) queryParams.append('hasHistory', params.hasHistory);

        const url = queryParams.toString() ? `${apiPaths.patients.base}?${queryParams.toString()}` : apiPaths.patients.base;
        const response = await axiosInstance.get<{ success: boolean; data: { patients: Patient[] } }>(url);
        return response.data.data.patients || [];
    },
    updatePatient: async (id: string, data: Partial<Patient>) => {
        const response = await axiosInstance.put<{ success: boolean; data: Patient }>(apiPaths.patients.detail(id), data);
        return response.data.data;
    },
    getPatient: async (id: string) => {
        const response = await axiosInstance.get<{ success: boolean; data: Patient }>(apiPaths.patients.detail(id));
        return response.data.data;
    },
    searchPatient: async (phone: string) => {
        const response = await axiosInstance.get<{ success: boolean; data: { patient: Patient | null } }>(`${apiPaths.patients.search}?phone=${phone}`);
        return response.data.data.patient;
    }
};

