import { Request } from 'express';

/**
 * Generates a where clause filter based on user clinic tenancy.
 * SUPER_ADMIN gets no filter (sees all), others are restricted to their clinicId.
 */
export const getClinicFilter = (req: Request) => {
    if (!req.user) return { id: 'NOT_AUTHENTICATED' }; // Fail closed

    if (req.user.role === 'SUPER_ADMIN') {
        return {};
    }

    return { clinicId: req.user.clinicId };
};
