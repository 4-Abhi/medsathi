import { z } from 'zod';

export const patientSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
    age: z.number().int().positive().optional().or(z.literal(0)),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    history: z.string().optional().or(z.literal('')),
});

export type PatientFormData = z.infer<typeof patientSchema>;
