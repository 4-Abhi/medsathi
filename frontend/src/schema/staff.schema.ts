import { z } from 'zod';

export const staffCategorySchema = z.object({
    name: z.string().min(2, 'Category name must be at least 2 characters'),
    defaultPortalRole: z.enum(['DOCTOR', 'RECEPTIONIST']).or(z.literal('')).nullable().optional(),
});

export const staffSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    staffCategoryId: z.string().min(1, 'Please select a category'),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
    shift: z.enum(['MORNING', 'EVENING', 'NIGHT', 'FULL_DAY']),
    specialization: z.string().optional().nullable(),
    grantPortalAccess: z.boolean(),
    portalDetails: z.object({
        username: z.string().optional().or(z.literal('')),
        password: z.string().optional().or(z.literal('')),
        role: z.enum(['DOCTOR', 'RECEPTIONIST']),
    }).optional().nullable(),
    // Temporary field for validation context? No, we'll use a hack or just refine on the whole object if we had the category role.
    // Wait, the schema doesn't know the category role just from the ID.
    // We would need to pass categories to the schema or refine in the component.
    // Actually, for now let's just keep the portal details refinement.
}).refine((data) => {
    if (data.grantPortalAccess) {
        if (!data.portalDetails) return false;
        if (!data.portalDetails.username || data.portalDetails.username.length < 3) return false;
        if (!data.portalDetails.password || data.portalDetails.password.length < 6) return false;
    }
    return true;
}, {
    message: "Valid username (min 3) and password (min 6) are required when granting portal access",
    path: ["portalDetails"],
});

export type StaffFormData = z.infer<typeof staffSchema>;
export type StaffCategoryFormData = z.infer<typeof staffCategorySchema>;
