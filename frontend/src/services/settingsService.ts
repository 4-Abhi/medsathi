import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import { ClinicSetting, User } from '../types';

export interface SettingsResponse {
    settings: ClinicSetting;
    profile: {
        clinicName: string;
        phone: string;
        address: string;
    };
}

export const settingsService = {
    getSettings: async () => {
        const response = await axiosInstance.get<{ success: boolean; data: SettingsResponse }>(apiPaths.settings.base);
        return response.data.data;
    },
    updateSettings: async (data: { profile: any; settings: any }) => {
        const response = await axiosInstance.put<{ success: boolean; data: { message: string } }>(apiPaths.settings.base, data);
        return response.data.data;
    },
};
