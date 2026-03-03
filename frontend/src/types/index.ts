export type UserRole = 'CLINIC_ADMIN' | 'DOCTOR' | 'RECEPTIONIST';

export interface User {
    token: string;
    id: string;
    username: string;
    name: string;
    role: UserRole;
    clinicId: string;
    clinicName?: string;
    passwordResetRequired: boolean;
}

export interface Patient {
    id: string;
    name: string;
    phone: string;
    email?: string;
    age?: number;
    gender?: string;
    history?: string;
    Appointments?: Appointment[];
    Invoices?: Invoice[];
}

export interface Appointment {
    id: string;
    appointmentDate: string;
    appointmentTime: string;
    purpose: string;
    doctorName: string;
    doctorId?: string;
    shouldRemind: boolean;
    reminderStatus: 'scheduled' | 'sent' | 'failed' | 'disabled';
    reminderMethod: 'SMS' | 'WhatsApp';
    reminderLeadTime: string;
    duration: number;
    endTime: string;
    PatientId: string;
    Patient?: Patient;
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    cancellationReason?: string;
    notes?: string;
    consultationFee?: number;
    Invoice?: Invoice;
}


export interface ClinicSetting {
    id: string;
    clinicId: string;
    address?: string;
    logoUrl?: string;
    defaultShouldRemind: boolean;
    defaultReminderTiming: string;
    defaultReminderMethod: 'SMS' | 'WhatsApp';
    messageTemplate: string;
    smsProvider: string;
    smsApiKey?: string;
    smsConfigured: boolean;
    currentPlan: string;
    usageLimit: number;
    usageCurrent: number;
    defaultAppointmentDuration: number;
}

export interface Invoice {
    id: string;
    clinicId: string;
    patientId: string;
    doctorId?: string;
    appointmentId?: string;
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    discountAmount: number;
    taxAmount: number;
    status: 'PAID' | 'PARTIAL' | 'PENDING' | 'VOIDED';
    paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'BANK' | 'MIXED';
    billingName?: string;
    billingPhone?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    Patient?: { id: string; name: string; phone?: string; email?: string };
    Staff?: { name: string };
    InvoiceItems?: InvoiceItem[];
    InvoicePayments?: InvoicePayment[];
}

export interface InvoicePayment {
    id: string;
    invoiceId: string;
    clinicId: string;
    amount: number;
    paymentMethod: string;
    reference?: string;
    notes?: string;
    createdAt: string;
}

export interface InvoiceItem {
    id: string;
    invoiceId: string;
    serviceName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface BillingStats {
    todayCollection: number;
    weekCollection: number;
    monthCollection: number;
    pendingAmount: number;
    totalInvoicesThisMonth: number;
}
