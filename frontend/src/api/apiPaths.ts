export const apiPaths = {
    auth: {
        login: '/auth/login',
        signup: '/auth/signup',
    },
    patients: {
        base: '/patients',
        search: '/patients/search',
        detail: (id: string) => `/patients/${id}`,
    },
    appointments: {
        base: '/appointments',
        detail: (id: string) => `/appointments/${id}`,
    },
    settings: {
        base: '/settings',
    },
    staff: {
        base: '/staff',
        doctors: '/staff/doctors',
        status: (id: string) => `/staff/${id}/status`,
    },
    staffCategories: {
        base: '/staff-categories',
        detail: (id: string) => `/staff-categories/${id}`,
    },
    dashboard: {
        base: '/dashboard',
        stats: '/dashboard/stats',
    },
    billing: {
        base: '/billing',
        dashboard: '/billing/dashboard',
        detail: (id: string) => `/billing/${id}`,
        payment: (id: string) => `/billing/${id}/payment`,
    }
} as const;
