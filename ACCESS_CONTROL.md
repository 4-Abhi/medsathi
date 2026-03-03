# User Role & Module Access Documentation

This document outlines the permissions and access levels for different user roles within the system: **Clinic Admin**, **Receptionist**, and **Doctor**.

## Access Matrix

| Module | Feature | Clinic Admin | Receptionist | Doctor |
| :--- | :--- | :---: | :---: | :---: |
| **Dashboard** | View Stats & Overview | ✅ Full Access | ✅ Full Access | ✅ Full Access |
| **Appointments** | View Appointment List | ✅ Full Access | ✅ Full Access | ✅ Full Access |
| | Schedule New Appt. | ✅ | ✅ | ❌ |
| | Reschedule Appt. | ✅ | ✅ | ❌ |
| | Update Appt. Status | ✅ | ✅ | ✅ |
| **Patients** | View Patient Directory | ✅ Full Access | ✅ Full Access | ✅ Full Access |
| | View Patient Profile | ✅ | ✅ | ✅ |
| | Register New Patient | ✅ | ✅ | ❌ |
| | Edit Patient Info | ✅ | ✅ | ✅ |
| | Manage Medical History | ✅ | ✅ | ✅ |
| **Staff** | View Staff Directory | ✅ | ✅ | ✅ |
| | Add/Edit Staff Profile | ✅ | ❌ | ❌ |
| | Manage Portal Access | ✅ | ❌ | ❌ |
| | View Activity Logs | ✅ | ❌ | ❌ |
| **Staff Categories** | Manage Category List | ✅ | ✅ | ✅ |
| **Billing** | View Invoices | ✅ | ✅ | ❌ |
| | Create New Invoice | ✅ | ✅ | ❌ |
| | Record Payments | ✅ | ✅ | ❌ |
| **Settings** | Clinic Configuration | ✅ | ❌ | ❌ |
| | Reminder Settings | ✅ | ❌ | ❌ |

## Role Descriptions

### 🛡️ Clinic Admin
The primary administrative role. Has full control over the clinic's data, staff management, and system configuration.
- **Key Power**: Managing staff accounts, portal access, and clinic-wide settings (like reminder timings).

### 📋 Receptionist
Focused on daily operations and patient management. Handles scheduling, patient registration, and billing.
- **Key Power**: Booking appointments and managing clinic finances (invoices/payments).

### 🩺 Doctor
Focused on patient care and medical records. Can view schedules and patient histories but does not handle administrative or financial tasks.
- **Key Power**: Updating appointment statuses and managing patient medical histories.

---
> [!NOTE]
> Access is enforced at both the UI level (frontend) and the API level (backend) to ensure data security.
