import Clinic from './Clinic.js';
import User from './User.js';
import Patient from './Patient.js';
import Appointment from './Appointment.js';
import ClinicSetting from './ClinicSetting.js';
import Invoice from './Invoice.js';
import InvoiceItem from './InvoiceItem.js';
import Staff from './Staff.js';
import ActivityLog from './ActivityLog.js';
import Subscription from './Subscription.js';
import StaffCategory from './StaffCategory.js';
import InvoicePayment from './InvoicePayment.js';
import WorkProfile from './WorkProfile.js';

// Clinic Associations
Clinic.hasMany(User, { foreignKey: 'clinicId' });
User.belongsTo(Clinic, { foreignKey: 'clinicId' });

Clinic.hasMany(Staff, { foreignKey: 'clinicId' });
Staff.belongsTo(Clinic, { foreignKey: 'clinicId' });

Clinic.hasOne(Subscription, { foreignKey: 'clinicId' });
Subscription.belongsTo(Clinic, { foreignKey: 'clinicId' });

Clinic.hasMany(StaffCategory, { foreignKey: 'clinicId' });
StaffCategory.belongsTo(Clinic, { foreignKey: 'clinicId' });

StaffCategory.hasMany(Staff, { foreignKey: 'staffCategoryId' });
Staff.belongsTo(StaffCategory, { foreignKey: 'staffCategoryId' });

Clinic.hasMany(Patient, { foreignKey: 'clinicId' });
Patient.belongsTo(Clinic, { foreignKey: 'clinicId' });

Clinic.hasMany(Invoice, { foreignKey: 'clinicId' });
Invoice.belongsTo(Clinic, { foreignKey: 'clinicId' });

// Staff - User association
Staff.hasOne(User, { foreignKey: 'staffId' });
User.belongsTo(Staff, { foreignKey: 'staffId' });

// User Associations
User.hasMany(Patient, { foreignKey: 'createdBy' });
Patient.belongsTo(User, { foreignKey: 'createdBy' });

User.hasMany(Appointment, { foreignKey: 'UserId' });
Appointment.belongsTo(User, { foreignKey: 'UserId' });

User.hasMany(ActivityLog, { foreignKey: 'portalUserId' });
ActivityLog.belongsTo(User, { foreignKey: 'portalUserId' });

// Patient - Appointment association
Patient.hasMany(Appointment, { foreignKey: 'PatientId' });
Appointment.belongsTo(Patient, { foreignKey: 'PatientId' });

// Invoice Associations
Patient.hasMany(Invoice, { foreignKey: 'patientId' });
Invoice.belongsTo(Patient, { foreignKey: 'patientId' });

Staff.hasMany(Invoice, { foreignKey: 'doctorId' });
Invoice.belongsTo(Staff, { foreignKey: 'doctorId' });

Appointment.hasOne(Invoice, { foreignKey: 'appointmentId' });
Invoice.belongsTo(Appointment, { foreignKey: 'appointmentId' });

Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId' });
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId' });

Invoice.hasMany(InvoicePayment, { foreignKey: 'invoiceId' });
InvoicePayment.belongsTo(Invoice, { foreignKey: 'invoiceId' });

// Clinic - ClinicSetting association
Clinic.hasOne(ClinicSetting, { foreignKey: 'clinicId' });
ClinicSetting.belongsTo(Clinic, { foreignKey: 'clinicId' });

export {
    Clinic,
    User,
    Patient,
    Appointment,
    ClinicSetting,
    Invoice,
    InvoiceItem,
    Staff,
    ActivityLog,
    Subscription,
    StaffCategory,
    InvoicePayment,
    WorkProfile
};
