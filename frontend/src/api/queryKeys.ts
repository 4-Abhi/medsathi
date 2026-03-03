export const queryKeys = {
    auth: {
        user: ['auth', 'user'] as const,
    },
    patients: {
        all: ['patients', 'list'] as const,
        detail: (id: string) => ['patients', 'detail', id] as const,
    },
    appointments: {
        all: ['appointments', 'list'] as const,
        detail: (id: string) => ['appointments', 'detail', id] as const,
    },
    settings: {
        all: ['settings'] as const,
    },
    staff: {
        all: ['staff'] as const,
        detail: (id: string) => ['staff', 'detail', id] as const,
        categories: ['staff', 'categories'] as const,
    },
    dashboard: {
        stats: ['dashboard', 'stats'] as const,
    },
    billing: {
        all: ['billing', 'list'] as const,
        stats: ['billing', 'stats'] as const,
        detail: (id: string) => ['billing', 'detail', id] as const,
    }
} as const;
