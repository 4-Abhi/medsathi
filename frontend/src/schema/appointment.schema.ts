import { z } from 'zod';

const appointmentBaseSchema = z.object({
    patientName: z.string().min(2, 'Patient name must be at least 2 characters'),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
    doctorName: z.string().optional(),
    doctorId: z.string().min(1, 'Please select a doctor'),
    date: z.string().min(1, 'Date is required'),
    time: z.string().min(1, 'Time is required'),
    duration: z.number().min(15, 'Minimum 15 mins').max(120, 'Maximum 120 mins').nullable().optional(),
    purpose: z.string().optional().or(z.literal('')),
    consultationFee: z.number().min(0, 'Fee must be a positive number').optional().or(z.literal(undefined)),
    notes: z.string().optional().or(z.literal('')),
    shouldRemind: z.boolean(),
    reminderMethod: z.enum(['SMS', 'WhatsApp']),
    reminderLeadTime: z.string(),
    status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']),
    cancellationReason: z.string().optional(),
});

export const appointmentSchema = appointmentBaseSchema.refine((data) => {
    // Combine date and time to check if it's in the past
    const appointmentDateTime = new Date(`${data.date}T${data.time}`);
    const now = new Date();
    return appointmentDateTime > now;
}, {
    message: "Appointment cannot be in the past",
    path: ["time"] // Show error on the time field
});


export type AppointmentFormData = z.infer<typeof appointmentSchema>;
