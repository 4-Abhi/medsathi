import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import { User } from '../types';

export interface LoginResponse extends User {
    expiresIn: number;
}

export const authService = {
    login: async (credentials: { username: string; password: string }) => {
        const response = await axiosInstance.post<{ success: boolean; data: LoginResponse & { token: string; user: any } }>(apiPaths.auth.login, credentials);
        return response.data.data;
    }
};
