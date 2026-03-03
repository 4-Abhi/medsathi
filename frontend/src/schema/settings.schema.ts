import { z } from 'zod';

export const settingsSchema = z.object({
    profile: z.object({
        clinicName: z.string().min(2, 'Clinic name must be at least 2 characters'),
        phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
        address: z.string().min(5, 'Address must be at least 5 characters'),
    }),
    settings: z.object({
        defaultShouldRemind: z.boolean(),
        defaultReminderTiming: z.string(),
        defaultReminderMethod: z.enum(['SMS', 'WhatsApp']),
        messageTemplate: z.string().min(1, 'Message template cannot be empty'),
        smsProvider: z.string(),
        smsApiKey: z.string(),
        smsConfigured: z.boolean(),
    }),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;
