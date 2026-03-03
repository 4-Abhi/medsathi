import axiosInstance from '../api/axiosInstance';
import { apiPaths } from '../api/apiPaths';
import { Invoice, BillingStats } from '../types';

export const billingService = {
    getInvoices: async (params?: any) => {
        const response = await axiosInstance.get<{ success: boolean; data: { invoices: Invoice[]; pagination: any } }>(apiPaths.billing.base, { params });
        return response.data.data;
    },
    getInvoice: async (id: string) => {
        const response = await axiosInstance.get<{ success: boolean; data: Invoice }>(apiPaths.billing.detail(id));
        return response.data.data;
    },
    createInvoice: async (data: any) => {
        const response = await axiosInstance.post<{ success: boolean; data: Invoice }>(apiPaths.billing.base, data);
        return response.data.data;
    },
    recordPayment: async (id: string, data: any) => {
        const response = await axiosInstance.patch<{ success: boolean; data: Invoice }>(apiPaths.billing.payment(id), data);
        return response.data.data;
    },
    getBillingStats: async () => {
        const response = await axiosInstance.get<{ success: boolean; data: BillingStats }>(apiPaths.billing.dashboard);
        return response.data.data;
    },
    voidInvoice: async (id: string) => {
        const response = await axiosInstance.delete<{ success: boolean; data: Invoice }>(`${apiPaths.billing.base}/${id}`);
        return response.data.data;
    }
};
