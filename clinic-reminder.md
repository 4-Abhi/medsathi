# ClinicReminder - Complete Specification
## SuperAdmin Manual Onboarding + Staff Module

---

## Table of Contents
1. [System Architecture](#system-architecture)
2. [User Roles & Permissions](#user-roles--permissions)
3. [SuperAdmin Panel - Clinic Onboarding](#superadmin-panel---clinic-onboarding)
4. [Staff Module - Complete Specification](#staff-module---complete-specification)
5. [Database Schema](#database-schema)
6. [Backend API Specification](#backend-api-specification)
7. [UI Design Specification](#ui-design-specification)
8. [Implementation Checklist](#implementation-checklist)

---

## System Architecture

### Three-Tier Access Structure

```
┌─────────────────────────────────────────────────────────┐
│ TIER 1: SuperAdmin (Your Team)                          │
│ Access: /superadmin                                      │
│                                                          │
│ Can:                                                     │
│ • Create/manage clinics                                  │
│ • View platform-wide stats                               │
│ • Manage subscriptions & billing                         │
│ • Suspend/delete clinics                                 │
│                                                          │
│ Cannot:                                                  │
│ • Access individual clinic's patient data                │
│ • Access individual clinic's appointment data            │
│ • Manage staff for specific clinics                      │
└─────────────────────────────────────────────────────────┘
                        ↓
              Creates Clinic + Admin
                        ↓
┌─────────────────────────────────────────────────────────┐
│ TIER 2: Clinic Admin (Clinic Owner/Manager)             │
│ Access: /login → /dashboard                              │
│ Role: CLINIC_ADMIN                                       │
│                                                          │
│ Can:                                                     │
│ • Manage staff (add/edit/deactivate)                     │
│ • Grant/revoke portal access to staff                    │
│ • View all patients                                      │
│ • View all appointments                                  │
│ • Manage billing                                         │
│ • Configure WhatsApp                                     │
│ • Manage clinic settings                                 │
│ • View reports                                           │
│                                                          │
│ Cannot:                                                  │
│ • Access other clinics' data                             │
│ • Change subscription plan (must contact SuperAdmin)     │
└─────────────────────────────────────────────────────────┘
                        ↓
              Creates Staff + Portal Users
                        ↓
┌─────────────────────────────────────────────────────────┐
│ TIER 3A: Doctor                                          │
│ Access: /login → /dashboard                              │
│ Role: DOCTOR                                             │
│                                                          │
│ Can:                                                     │
│ • View own appointments                                  │
│ • View assigned patients                                 │
│ • Add medical notes                                      │
│ • Mark appointments completed                            │
│ • Create prescriptions                                   │
│                                                          │
│ Cannot:                                                  │
│ • Manage staff                                           │
│ • View other doctors' appointments                       │
│ • Manage billing                                         │
│ • Change settings                                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ TIER 3B: Receptionist                                    │
│ Access: /login → /dashboard                              │
│ Role: RECEPTIONIST                                       │
│                                                          │
│ Can:                                                     │
│ • Register new patients                                  │
│ • Book appointments                                      │
│ • Send reminders                                         │
│ • View all appointments                                  │
│ • Basic billing                                          │
│                                                          │
│ Cannot:                                                  │
│ • Manage staff                                           │
│ • Add medical notes                                      │
│ • View detailed medical history                          │
│ • Change settings                                        │
└─────────────────────────────────────────────────────────┘
```

---

## User Roles & Permissions

### Role Hierarchy

| Role | Portal Access | Counts Toward Limit | Created By |
|------|--------------|---------------------|------------|
| **SUPERADMIN** | Yes (separate panel) | No | System (your team) |
| **CLINIC_ADMIN** | Yes | Yes | SuperAdmin during clinic creation |
| **DOCTOR** | Yes | Yes | Clinic Admin |
| **RECEPTIONIST** | Yes | Yes | Clinic Admin |
| **Staff (No Portal)** | No | No | Clinic Admin |

### Permission Matrix

| Feature | SuperAdmin | Clinic Admin | Doctor | Receptionist |
|---------|-----------|--------------|--------|--------------|
| Create Clinics | ✅ | ❌ | ❌ | ❌ |
| Manage Own Clinic Settings | ❌ | ✅ | ❌ | ❌ |
| Add/Edit Staff | ❌ | ✅ | ❌ | ❌ |
| Grant Portal Access | ❌ | ✅ | ❌ | ❌ |
| View All Appointments | ❌ | ✅ | ❌ | ✅ |
| View Own Appointments | ❌ | ✅ | ✅ | ❌ |
| Add Medical Notes | ❌ | ✅ | ✅ | ❌ |
| Register Patients | ❌ | ✅ | ❌ | ✅ |
| Manage Billing | ❌ | ✅ | ❌ | ✅ |
| Send Reminders | ❌ | ✅ | ❌ | ✅ |

---

## SuperAdmin Panel - Clinic Onboarding

### SuperAdmin Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│ ClinicReminder - SuperAdmin Panel                          │
│ Logged in as: admin@clinicreminder.com          [Logout]   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ [Dashboard] [Clinics] [Subscriptions] [Settings]           │
│                                                             │
│ Platform Overview                                           │
│ ───────────────────                                         │
│                                                             │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│ │ Total Clinics│ │Active Clinics│ │ Total Revenue│        │
│ │     24       │ │      22      │ │  ₹12,000/mo  │        │
│ └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                             │
│ Recent Clinics                               [+ Add Clinic]│
│ ──────────────                                              │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Dr. Sharma's Clinic                     🟢 Active   │   │
│ │ Delhi · Basic Plan (₹500/mo)                        │   │
│ │ Admin: Dr. Amit Sharma (+91-9876543210)            │   │
│ │ Created: Feb 10, 2025 · 2 portal users             │   │
│ │                                                     │   │
│ │ [View Details] [Suspend] [Edit]                    │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ City Hospital                           🟢 Active   │   │
│ │ Mumbai · Professional Plan (₹1,000/mo)              │   │
│ │ Admin: Dr. Meera Patel (+91-9823456789)            │   │
│ │ Created: Feb 8, 2025 · 4 portal users              │   │
│ │                                                     │   │
│ │ [View Details] [Suspend] [Edit]                    │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Create Clinic Flow (SuperAdmin)

#### Step 1: Clinic Basic Information

```
┌─────────────────────────────────────────────────────────────┐
│ Create New Clinic                                    [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Step 1 of 3: Clinic Information                             │
│ ════════════════════════════════════                        │
│                                                             │
│ Clinic Name *                                               │
│ [________________________________________]                  │
│ Example: Dr. Sharma's Clinic, City Hospital                 │
│                                                             │
│ Address *                                                   │
│ [________________________________________]                  │
│ [________________________________________]                  │
│                                                             │
│ City *                                                      │
│ [________________________________________]                  │
│                                                             │
│ State *                                                     │
│ [Select State ▼]                                           │
│                                                             │
│ PIN Code *                                                  │
│ [______]                                                    │
│                                                             │
│ Clinic Phone *                                              │
│ [+91-________________]                                      │
│                                                             │
│ Clinic Email (Optional)                                     │
│ [________________________________________]                  │
│                                                             │
│                                [Cancel]  [Next: Admin →]    │
└─────────────────────────────────────────────────────────────┘
```

#### Step 2: Clinic Admin Information

```
┌─────────────────────────────────────────────────────────────┐
│ Create New Clinic                                    [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Step 2 of 3: Clinic Administrator                           │
│ ════════════════════════════════════                        │
│                                                             │
│ This person will have full control of the clinic account.   │
│                                                             │
│ Admin Full Name *                                           │
│ [________________________________________]                  │
│                                                             │
│ Work Profile *                                              │
│ [Select Profile ▼]                                         │
│   • Clinic Owner                                            │
│   • Doctor (Owner)                                          │
│   • Administrator                                           │
│   • Manager                                                 │
│                                                             │
│ Phone Number *                                              │
│ [+91-________________]                                      │
│ This will be used for login and communication               │
│                                                             │
│ Email Address *                                             │
│ [________________________________________]                  │
│                                                             │
│ ─────────────────────────────────────────────────────      │
│                                                             │
│ Login Credentials                                           │
│                                                             │
│ Username *                                                  │
│ [________________________________________]                  │
│ ✓ Available                                                 │
│                                                             │
│ Temporary Password *                                        │
│ [TempPass123!___________] [Generate Random 🔄]             │
│                                                             │
│ [✓] Require password change on first login                 │
│ [✓] Send credentials via SMS to +91-9876543210             │
│                                                             │
│                        [← Back]  [Next: Subscription →]     │
└─────────────────────────────────────────────────────────────┘
```

#### Step 3: Subscription Plan

```
┌─────────────────────────────────────────────────────────────┐
│ Create New Clinic                                    [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Step 3 of 3: Subscription Plan                              │
│ ════════════════════════════════                            │
│                                                             │
│ Select a subscription plan for this clinic:                 │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ (•) Basic Plan                       ₹500/month       │  │
│ │                                                       │  │
│ │     • Up to 2 portal users                           │  │
│ │     • Unlimited patients                             │  │
│ │     • Unlimited appointments                         │  │
│ │     • WhatsApp reminders                             │  │
│ │     • Basic billing                                  │  │
│ │                                                       │  │
│ │     Best for: Small clinics with 1-2 doctors         │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ ( ) Professional Plan                ₹1,000/month     │  │
│ │                                                       │  │
│ │     • Up to 5 portal users                           │  │
│ │     • Everything in Basic                            │  │
│ │     • Prescription templates                         │  │
│ │     • SMS backup reminders                           │  │
│ │     • Monthly reports                                │  │
│ │                                                       │  │
│ │     Best for: Medium clinics with 3-5 doctors        │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ ( ) Enterprise Plan                  ₹1,500/month     │  │
│ │                                                       │  │
│ │     • Unlimited portal users                         │  │
│ │     • Everything in Professional                     │  │
│ │     • Multi-location support                         │  │
│ │     • Priority support                               │  │
│ │     • Custom features                                │  │
│ │                                                       │  │
│ │     Best for: Hospitals & large clinics              │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ Billing Start Date                                          │
│ [Today - Feb 15, 2025 ▼]                                   │
│                                                             │
│                              [← Back]  [Create Clinic]      │
└─────────────────────────────────────────────────────────────┘
```

#### Step 4: Confirmation & Credentials

```
┌─────────────────────────────────────────────────────────────┐
│ ✓ Clinic Created Successfully!                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Clinic Details                                              │
│ ──────────────                                              │
│                                                             │
│ Clinic Name: Dr. Sharma's Clinic                            │
│ Location: Delhi                                             │
│ Plan: Basic (₹500/month)                                    │
│ Clinic ID: CLINIC_001                                       │
│                                                             │
│ Administrator Details                                        │
│ ────────────────────                                        │
│                                                             │
│ Name: Dr. Amit Sharma                                       │
│ Phone: +91-9876543210                                       │
│ Email: amit@example.com                                     │
│                                                             │
│ Login Credentials (Share with Admin)                        │
│ ─────────────────────────────────────                       │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Login URL: https://app.clinicreminder.com/login     │    │
│ │ Username:  admin.sharma                             │    │
│ │ Password:  TempPass123!                             │    │
│ │                                                     │    │
│ │ ⚠️ Admin must change password on first login       │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ [Copy All] [Copy Username] [Copy Password] [Send SMS]      │
│                                                             │
│ SMS Template Preview:                                       │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Welcome to ClinicReminder!                          │    │
│ │                                                     │    │
│ │ Your clinic account is ready.                       │    │
│ │ Login: app.clinicreminder.com/login                 │    │
│ │ Username: admin.sharma                              │    │
│ │ Password: TempPass123!                              │    │
│ │                                                     │    │
│ │ Change password on first login.                     │    │
│ │ Need help? WhatsApp: +91-XXXXXXXXXX                 │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│                  [View Clinic Details]  [Create Another]    │
│                                                             │
│                              [Done]                         │
└─────────────────────────────────────────────────────────────┘
```

---

### View Clinic Details (SuperAdmin)

```
┌─────────────────────────────────────────────────────────────┐
│ Dr. Sharma's Clinic                              [← Back]   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Status: 🟢 Active                         [Suspend Clinic]  │
│                                                             │
│ Clinic Information                                          │
│ ─────────────────                                           │
│                                                             │
│ Clinic ID: CLINIC_001                                       │
│ Address: 123 MG Road, Delhi, 110001                         │
│ Phone: +91-9876543210                                       │
│ Email: contact@sharmaclinic.com                             │
│ Created: Feb 10, 2025                                       │
│                                                             │
│ Administrator                                               │
│ ─────────────                                               │
│                                                             │
│ Name: Dr. Amit Sharma                                       │
│ Phone: +91-9876543210                                       │
│ Email: amit@example.com                                     │
│ Username: admin.sharma                                      │
│ Last Login: Feb 14, 2025 at 10:30 AM                        │
│                                                             │
│ Subscription                                                │
│ ────────────                                                │
│                                                             │
│ Plan: Basic (₹500/month)                                    │
│ Portal Users: 2/2 (limit reached)                           │
│ Status: Active                                              │
│ Next Billing: Mar 15, 2025                                  │
│ Total Paid: ₹500                                            │
│                                                             │
│ [Change Plan] [View Billing History]                       │
│                                                             │
│ Usage Statistics                                            │
│ ──────────────────                                          │
│                                                             │
│ Total Staff: 8                                              │
│ Portal Users: 2 (CLINIC_ADMIN: 1, DOCTOR: 1)               │
│ Total Patients: 124                                         │
│ Appointments (This Month): 56                               │
│ Reminders Sent: 112                                         │
│                                                             │
│ Actions                                                     │
│ ───────                                                     │
│                                                             │
│ [Reset Admin Password] [Edit Clinic Details] [Delete]      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Staff Module - Complete Specification

### Overview

The Staff Module allows **Clinic Admins** to:
- Add staff members (doctors, nurses, receptionists, etc.)
- Grant portal access to selected staff (within subscription limits)
- Manage portal users (reset passwords, revoke access)
- View activity logs
- Track portal user usage against subscription limits

### Key Concepts

#### 1. Staff Member
**Definition:** Anyone who works at the clinic (stored in database)

**Examples:**
- Doctors (full-time, part-time, visiting)
- Nurses
- Receptionists
- Lab Technicians
- Pharmacists
- Accountants
- Cleaning staff
- Security guards

**Important:** 
- Can have unlimited staff members
- Stored for records, scheduling, reference
- Does NOT count toward subscription limit

#### 2. Portal User
**Definition:** Staff member with login credentials (username + password)

**Examples:**
- Clinic Admin (CLINIC_ADMIN role)
- Doctors who need system access (DOCTOR role)
- Receptionists who book appointments (RECEPTIONIST role)

**Important:**
- COUNTS toward subscription limit
- Basic Plan: 2 portal users max
- Professional Plan: 5 portal users max
- Enterprise Plan: Unlimited portal users

#### 3. Portal Access = Login Credentials

```
Staff Member ≠ Portal User

Staff Member = Record in database (unlimited)
Portal User = Staff Member + Username + Password (limited by plan)
```

**Example:**
```
Total Staff: 8 people
Portal Users: 2 people (who can login)

Staff List:
1. Dr. Amit Sharma (Clinic Owner)     → ✅ Portal Access (CLINIC_ADMIN)
2. Dr. Priya Mehta (Doctor)           → ✅ Portal Access (DOCTOR)
3. Dr. Rajesh Kumar (Doctor)          → 🚫 No Access (just a record)
4. Sunita Rao (Nurse)                 → 🚫 No Access
5. Kavita Singh (Nurse)               → 🚫 No Access
6. Rajesh Kumar (Receptionist)        → 🚫 No Access
7. Meena Gupta (Accountant)           → 🚫 No Access
8. Ram Singh (Cleaning)               → 🚫 No Access

Subscription: Basic Plan
Portal Users: 2/2 (Dr. Amit, Dr. Priya)
Available Slots: 0

To add more portal users → Must upgrade to Professional Plan
```

---

### Staff Management Page (Clinic Admin View)

```
┌─────────────────────────────────────────────────────────────┐
│ ClinicReminder                                              │
│ Dr. Sharma's Clinic                            Dr. Amit ▼   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ [Dashboard] [Patients] [Appointments] [Staff] [Reminders]  │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Staff Members (8)                                           │
│                                                             │
│ Portal Users: 2/2 🔴                    [Upgrade Plan]      │
│ [████████████████████████████] 100% used                   │
│                                                             │
│                                      [+ Add Staff Member]   │
│                                                             │
│ [🔍 Search by name or phone...]  [All Roles ▼]  [Filters]  │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Name            Role         Phone        Portal    │    │
│ │                                          Access      │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Dr. Amit Sharma Clinic Owner +91-98765  ✅ ADMIN   │···││
│ │ (You)                                   Last: 5m    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Dr. Priya Mehta Doctor       +91-98234  ✅ DOCTOR  │···││
│ │                                         Last: 2h    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Dr. Rajesh K.   Doctor       +91-99876  🚫 No      │···││
│ │                                           Access    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Sunita Rao      Nurse        +91-97654  🚫 No      │···││
│ │                                           Access    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Kavita Singh    Nurse        +91-96543  🚫 No      │···││
│ │                                           Access    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Rajesh Kumar    Receptionist +91-95432  🚫 No      │···││
│ │                                           Access    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Meena Gupta     Accountant   +91-94321  🚫 No      │···││
│ │                                           Access    │    │
│ ├─────────────────────────────────────────────────────┤    │
│ │ Ram Singh       Cleaning     +91-93210  🚫 No      │···││
│ │                                           Access    │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ℹ️ You've reached your portal user limit (2/2)             │
│   Upgrade to Professional Plan for 5 portal users           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Add Staff Member Modal

```
┌─────────────────────────────────────────────────────────────┐
│ Add Staff Member                                     [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Basic Information                                           │
│ ═════════════════                                           │
│                                                             │
│ Full Name *                                                 │
│ [________________________________________]                  │
│                                                             │
│ Work Profile *                                              │
│ [Select work profile ▼]                                    │
│   • Doctor                                                  │
│   • Nurse                                                   │
│   • Receptionist                                            │
│   • Lab Technician                                          │
│   • Pharmacist                                              │
│   • Front Desk                                              │
│   • Accountant                                              │
│   • Cleaning Staff                                          │
│   • Security Guard                                          │
│   • Other                                                   │
│                                                             │
│ Phone Number *                                              │
│ [+91-________________]                                      │
│                                                             │
│ Email (Optional)                                            │
│ [________________________________________]                  │
│                                                             │
│ Shift Timing                                                │
│ ( ) Morning (9 AM - 2 PM)                                  │
│ ( ) Evening (3 PM - 8 PM)                                  │
│ ( ) Night (8 PM - 8 AM)                                    │
│ (•) Full Day (9 AM - 8 PM)                                 │
│                                                             │
│ ─────────────────────────────────────────────────────      │
│                                                             │
│ Portal Access                                               │
│ ═════════════                                               │
│                                                             │
│ ☐ Give portal access to this staff member                  │
│                                                             │
│ Portal Users: 2/2 (limit reached)                          │
│ ⚠️ You've reached your portal user limit                   │
│                                                             │
│ [Upgrade to Professional Plan]                             │
│                                                             │
│ [If checkbox is checked AND under limit, show:]            │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ Username *                                            │  │
│ │ [____________________]  ✓ Available                  │  │
│ │                                                       │  │
│ │ Portal Role *                                         │  │
│ │ [DOCTOR ▼]  ← Auto-selected based on work profile   │  │
│ │                                                       │  │
│ │ Temporary Password *                                  │  │
│ │ [____________________] [Generate Random 🔄]          │  │
│ │                                                       │  │
│ │ ℹ️ Staff will be required to change on first login  │  │
│ │                                                       │  │
│ │ Permissions for DOCTOR role:                          │  │
│ │ ✓ View own appointments                               │  │
│ │ ✓ View assigned patients                              │  │
│ │ ✓ Add medical notes                                   │  │
│ │ ✓ Mark appointments completed                         │  │
│ │ ✓ Create prescriptions                                │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│                               [Cancel]  [Add Staff Member]  │
└─────────────────────────────────────────────────────────────┘
```

**Validation Rules:**
- If portal user limit reached → checkbox is disabled
- If checkbox enabled but limit reached on submit → show error
- Username must be unique across all clinics
- Phone must be unique within clinic
- Portal role auto-maps from work profile:
  - Doctor → DOCTOR
  - Receptionist → RECEPTIONIST
  - Others → RECEPTIONIST (if granting access) or No Access

---

### Grant Portal Access Modal (For Existing Staff)

**Triggered when:** Admin clicks "Grant Portal Access" for staff without access

```
┌─────────────────────────────────────────────────────────────┐
│ Grant Portal Access                                  [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Granting portal access to:                                  │
│ Dr. Rajesh Kumar (Doctor)                                   │
│                                                             │
│ Username *                                                  │
│ [dr.rajesh____________]  ✓ Available                       │
│                                                             │
│ Portal Role *                                               │
│ [DOCTOR ▼]  ← Auto-selected based on work profile         │
│   • DOCTOR (recommended for Doctor)                         │
│   • RECEPTIONIST                                            │
│                                                             │
│ Temporary Password *                                        │
│ [TempPass123!_________] [Generate Random 🔄]               │
│                                                             │
│ ℹ️ Staff will be required to change password on first login│
│                                                             │
│ Permissions for DOCTOR role:                                │
│ ✓ View own appointments                                     │
│ ✓ View assigned patients                                    │
│ ✓ Add medical notes                                         │
│ ✓ Mark appointments completed                               │
│ ✓ Create prescriptions                                      │
│                                                             │
│ Portal Users: 2/5 available                                 │
│                                                             │
│                              [Cancel]  [Grant Access]       │
└─────────────────────────────────────────────────────────────┘
```

**If limit reached:**
```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ Portal User Limit Reached                         [×]   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ You're on the Basic Plan                                    │
│ Current portal users: 2/2                                   │
│                                                             │
│ To add more users, upgrade to:                              │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ 💼 Professional Plan                 ₹1,000/month     │  │
│ │                                                       │  │
│ │ • Up to 5 portal users (+3 more)                     │  │
│ │ • Everything in Basic                                │  │
│ │ • Prescription templates                             │  │
│ │ • SMS backup reminders                               │  │
│ │ • Monthly reports                                    │  │
│ │                                                       │  │
│ │                         [Upgrade to Professional]    │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ 🏢 Enterprise Plan                   ₹1,500/month     │  │
│ │                                                       │  │
│ │ • Unlimited portal users                             │  │
│ │ • Everything in Professional                         │  │
│ │ • Multi-location support                             │  │
│ │ • Priority support                                   │  │
│ │ • Custom features                                    │  │
│ │                                                       │  │
│ │                            [Upgrade to Enterprise]   │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│                                         [Maybe Later]       │
└─────────────────────────────────────────────────────────────┘
```

**Note:** When "Upgrade to Professional" clicked → Contact SuperAdmin flow
```
┌─────────────────────────────────────────────────────────────┐
│ Contact Admin to Upgrade                             [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ To upgrade your plan, please contact our support team:      │
│                                                             │
│ 📞 Call: +91-XXXXXXXXXX                                     │
│ 💬 WhatsApp: +91-XXXXXXXXXX                                 │
│ ✉️ Email: support@clinicreminder.com                        │
│                                                             │
│ We'll upgrade your plan within 24 hours.                    │
│                                                             │
│                                              [Close]        │
└─────────────────────────────────────────────────────────────┘
```

---

### Actions Menu (···)

**For Staff WITH Portal Access:**
```
┌────────────────────────┐
│ ✏️ Edit Details        │
│ 🔑 Reset Password      │
│ 📊 View Activity Logs  │
│ ──────────────────────│
│ 🚫 Revoke Portal Access│
│ ❌ Deactivate Staff    │
└────────────────────────┘
```

**For Staff WITHOUT Portal Access:**
```
┌────────────────────────┐
│ ✏️ Edit Details        │
│ ──────────────────────│
│ ✅ Grant Portal Access │
│ ❌ Deactivate Staff    │
└────────────────────────┘
```

**Special: For Primary Admin (themselves):**
```
┌────────────────────────┐
│ ✏️ Edit My Profile     │
│ 🔑 Change Password     │
│ 📊 View My Activity    │
│ ──────────────────────│
│ 🚫 Cannot deactivate   │
│    (You're primary     │
│     admin)             │
└────────────────────────┘
```

---

### Edit Staff Details Modal

```
┌─────────────────────────────────────────────────────────────┐
│ Edit Staff Member                                    [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Full Name *                                                 │
│ [Dr. Amit Sharma___________________]                        │
│                                                             │
│ Work Profile *                                              │
│ [Doctor ▼]                                                 │
│                                                             │
│ Phone Number *                                              │
│ [+91-9876543210________]                                    │
│                                                             │
│ Email                                                       │
│ [amit@example.com______]                                    │
│                                                             │
│ Shift Timing                                                │
│ ( ) Morning (9 AM - 2 PM)                                  │
│ (•) Evening (3 PM - 8 PM)                                  │
│ ( ) Night (8 PM - 8 AM)                                    │
│ ( ) Full Day (9 AM - 8 PM)                                 │
│                                                             │
│ [Only shown if staff has portal access:]                    │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ Portal Access Details                                 │  │
│ │ ═════════════════════                                 │  │
│ │                                                       │  │
│ │ Username: dr.amit (cannot be changed)                │  │
│ │ Role: DOCTOR                                          │  │
│ │ Last login: 2 hours ago                              │  │
│ │ Status: 🟢 Active                                    │  │
│ │                                                       │  │
│ │ [Reset Password]  [Revoke Access]                    │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│                               [Cancel]  [Save Changes]      │
└─────────────────────────────────────────────────────────────┘
```

---

### Reset Password Modal

```
┌─────────────────────────────────────────────────────────────┐
│ Reset Password                                       [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Resetting password for:                                     │
│ Dr. Amit Sharma (dr.amit)                                   │
│                                                             │
│ New Password *                                              │
│ [_______________________________] [Generate Random 🔄]      │
│                                                             │
│ [✓] Require password change on next login                  │
│                                                             │
│ ⚠️ The user will be logged out immediately from all devices│
│                                                             │
│                               [Cancel]  [Reset Password]    │
└─────────────────────────────────────────────────────────────┘
```

**Success Modal:**
```
┌─────────────────────────────────────────────────────────────┐
│ ✓ Password Reset Successfully                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ New password for Dr. Amit Sharma:                           │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ NewPass456!                                         │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ [Copy Password]                                             │
│                                                             │
│ Please share this with Dr. Amit Sharma.                     │
│ They will be asked to change it on next login.              │
│                                                             │
│                                              [Done]         │
└─────────────────────────────────────────────────────────────┘
```

---

### Revoke Portal Access Confirmation

```
┌─────────────────────────────────────────────────────────────┐
│ Revoke Portal Access?                                [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ⚠️ Are you sure you want to revoke portal access?          │
│                                                             │
│ Staff: Dr. Amit Sharma                                      │
│ Role: DOCTOR                                                │
│                                                             │
│ This will:                                                  │
│ • Log out Dr. Amit immediately from all devices             │
│ • Remove access to the system                               │
│ • Free up 1 portal user slot (1/2 used)                    │
│ • Preserve all historical data                              │
│                                                             │
│ They can still work at the clinic, just without system      │
│ access. You can grant access again later.                   │
│                                                             │
│                              [Cancel]  [Revoke Access]      │
└─────────────────────────────────────────────────────────────┘
```

---

### Deactivate Staff Modal

```
┌─────────────────────────────────────────────────────────────┐
│ Deactivate Staff Member                              [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ⚠️ Are you sure you want to deactivate this staff member?  │
│                                                             │
│ Staff: Dr. Amit Sharma                                      │
│ Role: Doctor                                                │
│                                                             │
│ This will:                                                  │
│ • Revoke portal access immediately (if any)                 │
│ • Remove from active staff list                             │
│ • Free up 1 portal user slot (if applicable)               │
│ • Preserve all historical data                              │
│ • Mark as "Inactive" in records                             │
│                                                             │
│ Reason for deactivation (optional)                          │
│ [Select reason ▼]                                          │
│   • Resigned                                                │
│   • Terminated                                              │
│   • On Leave (Long-term)                                    │
│   • Retired                                                 │
│   • Other                                                   │
│                                                             │
│ Additional notes (optional)                                 │
│ [_____________________________]                             │
│ [_____________________________]                             │
│                                                             │
│ You can reactivate this staff member later from the         │
│ "Inactive Staff" filter.                                    │
│                                                             │
│                               [Cancel]  [Deactivate]        │
└─────────────────────────────────────────────────────────────┘
```

---

### Activity Logs Modal

```
┌─────────────────────────────────────────────────────────────┐
│ Activity Logs - Dr. Amit Sharma                      [×]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ [All Actions ▼]         [Last 30 days ▼]      [Export CSV] │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 🔐 Login                                            │    │
│ │ Feb 15, 2025 at 9:30 AM                            │    │
│ │ IP: 103.45.67.89 · Chrome on Windows              │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 📅 Appointment Created                              │    │
│ │ Feb 15, 2025 at 9:45 AM                            │    │
│ │ Patient: Ramesh Gupta                              │    │
│ │ Appointment: Feb 20, 2025 at 10:00 AM             │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 📝 Medical Note Added                               │    │
│ │ Feb 15, 2025 at 10:15 AM                           │    │
│ │ Patient: Sita Devi                                 │    │
│ │ Note: "Patient reports improvement..."             │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ ✅ Appointment Completed                            │    │
│ │ Feb 15, 2025 at 11:00 AM                           │    │
│ │ Patient: Sita Devi                                 │    │
│ │ Appointment ID: APPT_123                           │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 💊 Prescription Created                             │    │
│ │ Feb 15, 2025 at 11:05 AM                           │    │
│ │ Patient: Sita Devi                                 │    │
│ │ Medicines: Paracetamol 500mg, Amoxicillin         │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ 🚪 Logout                                           │    │
│ │ Feb 15, 2025 at 6:00 PM                            │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│                             [Load More (50 more logs)]      │
│                                                             │
│                                              [Close]        │
└─────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### 1. SuperAdmins Table
```sql
CREATE TABLE superadmins (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_email (email),
  INDEX idx_is_active (is_active)
);
```

### 2. Clinics Table
```sql
CREATE TABLE clinics (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pin_code VARCHAR(10),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  
  primary_admin_id VARCHAR(36), -- References staff.id
  
  status ENUM('ACTIVE', 'SUSPENDED', 'CLOSED') DEFAULT 'ACTIVE',
  
  created_by VARCHAR(36), -- SuperAdmin ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (primary_admin_id) REFERENCES staff(id),
  FOREIGN KEY (created_by) REFERENCES superadmins(id),
  
  INDEX idx_status (status),
  INDEX idx_created_by (created_by),
  INDEX idx_phone (phone)
);
```

### 3. Subscriptions Table
```sql
CREATE TABLE subscriptions (
  id VARCHAR(36) PRIMARY KEY,
  clinic_id VARCHAR(36) UNIQUE NOT NULL,
  
  plan ENUM('BASIC', 'PROFESSIONAL', 'ENTERPRISE') NOT NULL,
  max_portal_users INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  
  status ENUM('ACTIVE', 'CANCELLED', 'EXPIRED') DEFAULT 'ACTIVE',
  
  current_period_start DATE NOT NULL,
  current_period_end DATE NOT NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
  
  INDEX idx_clinic_status (clinic_id, status),
  INDEX idx_period_end (current_period_end)
);
```

### 4. Staff Table
```sql
CREATE TABLE staff (
  id VARCHAR(36) PRIMARY KEY,
  clinic_id VARCHAR(36) NOT NULL,
  
  name VARCHAR(255) NOT NULL,
  work_profile VARCHAR(100) NOT NULL, -- Doctor, Nurse, Receptionist, etc.
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  
  shift ENUM('MORNING', 'EVENING', 'NIGHT', 'FULL_DAY') DEFAULT 'FULL_DAY',
  
  joined_date DATE NOT NULL,
  status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
  
  is_primary_admin BOOLEAN DEFAULT false, -- Flag for clinic's main admin
  
  deactivated_at TIMESTAMP NULL,
  deactivation_reason ENUM('RESIGNED', 'TERMINATED', 'ON_LEAVE', 'RETIRED', 'OTHER') NULL,
  deactivation_notes TEXT NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_phone_per_clinic (clinic_id, phone),
  
  INDEX idx_clinic_status (clinic_id, status),
  INDEX idx_work_profile (work_profile),
  INDEX idx_is_primary_admin (is_primary_admin)
);
```

### 5. Portal Users Table
```sql
CREATE TABLE portal_users (
  id VARCHAR(36) PRIMARY KEY,
  staff_id VARCHAR(36) UNIQUE NOT NULL,
  
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  
  role ENUM('CLINIC_ADMIN', 'DOCTOR', 'RECEPTIONIST') NOT NULL,
  
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP NULL,
  
  password_reset_required BOOLEAN DEFAULT true, -- Force change on first login
  password_version INT DEFAULT 1, -- Increment on password reset to invalidate old sessions
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
  
  INDEX idx_username (username),
  INDEX idx_staff_role (staff_id, role),
  INDEX idx_is_active (is_active)
);
```

### 6. Activity Logs Table
```sql
CREATE TABLE activity_logs (
  id VARCHAR(36) PRIMARY KEY,
  portal_user_id VARCHAR(36) NOT NULL,
  clinic_id VARCHAR(36) NOT NULL,
  
  action VARCHAR(100) NOT NULL, -- LOGIN, LOGOUT, APPOINTMENT_CREATED, etc.
  
  entity_type VARCHAR(50), -- APPOINTMENT, PATIENT, STAFF, etc.
  entity_id VARCHAR(36),
  
  ip_address VARCHAR(45),
  user_agent TEXT,
  
  details JSON, -- Additional action-specific data
  
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (portal_user_id) REFERENCES portal_users(id) ON DELETE CASCADE,
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
  
  INDEX idx_user_timestamp (portal_user_id, timestamp),
  INDEX idx_clinic_timestamp (clinic_id, timestamp),
  INDEX idx_action (action)
);
```

### 7. Billing History Table (Optional - for tracking)
```sql
CREATE TABLE billing_history (
  id VARCHAR(36) PRIMARY KEY,
  clinic_id VARCHAR(36) NOT NULL,
  subscription_id VARCHAR(36) NOT NULL,
  
  amount DECIMAL(10, 2) NOT NULL,
  plan ENUM('BASIC', 'PROFESSIONAL', 'ENTERPRISE') NOT NULL,
  
  billing_period_start DATE NOT NULL,
  billing_period_end DATE NOT NULL,
  
  status ENUM('PENDING', 'PAID', 'FAILED') DEFAULT 'PENDING',
  payment_method ENUM('CASH', 'UPI', 'BANK_TRANSFER', 'CARD') NULL,
  
  paid_at TIMESTAMP NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE,
  
  INDEX idx_clinic_status (clinic_id, status),
  INDEX idx_billing_period (billing_period_start, billing_period_end)
);
```

---

## Backend API Specification

### SuperAdmin APIs

#### 1. SuperAdmin Login
```
POST /api/superadmin/auth/login

Request Body:
{
  "email": "admin@clinicreminder.com",
  "password": "SuperSecurePass123!"
}

Response:
{
  "success": true,
  "data": {
    "superadmin": {
      "id": "sa_001",
      "name": "Admin",
      "email": "admin@clinicreminder.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. Get All Clinics
```
GET /api/superadmin/clinics

Query Parameters:
- status (optional): ACTIVE, SUSPENDED, CLOSED
- plan (optional): BASIC, PROFESSIONAL, ENTERPRISE
- search (optional): Search by clinic name, phone, admin name
- limit (optional): Default 20
- offset (optional): For pagination

Response:
{
  "success": true,
  "data": {
    "clinics": [
      {
        "id": "clinic_001",
        "name": "Dr. Sharma's Clinic",
        "city": "Delhi",
        "phone": "+91-9876543210",
        "status": "ACTIVE",
        "subscription": {
          "plan": "BASIC",
          "price": 500,
          "portalUsers": "2/2"
        },
        "admin": {
          "name": "Dr. Amit Sharma",
          "phone": "+91-9876543210",
          "lastLogin": "2025-02-14T10:30:00Z"
        },
        "stats": {
          "totalStaff": 8,
          "totalPatients": 124,
          "appointmentsThisMonth": 56
        },
        "createdAt": "2025-02-10T00:00:00Z"
      }
    ],
    "pagination": {
      "total": 24,
      "limit": 20,
      "offset": 0
    },
    "stats": {
      "totalClinics": 24,
      "activeClinics": 22,
      "suspendedClinics": 2,
      "totalRevenue": 12000
    }
  }
}
```

#### 3. Create Clinic
```
POST /api/superadmin/clinics

Request Body:
{
  "clinic": {
    "name": "Dr. Sharma's Clinic",
    "address": "123 MG Road",
    "city": "Delhi",
    "state": "Delhi",
    "pinCode": "110001",
    "phone": "+91-9876543210",
    "email": "contact@sharmaclinic.com"
  },
  "admin": {
    "name": "Dr. Amit Sharma",
    "workProfile": "Clinic Owner",
    "phone": "+91-9876543210",
    "email": "amit@example.com",
    "username": "admin.sharma",
    "password": "TempPass123!"
  },
  "subscription": {
    "plan": "BASIC",
    "startDate": "2025-02-15"
  },
  "sendSMS": true
}

Response:
{
  "success": true,
  "data": {
    "clinic": {
      "id": "clinic_001",
      "name": "Dr. Sharma's Clinic",
      "phone": "+91-9876543210",
      "status": "ACTIVE"
    },
    "admin": {
      "staffId": "staff_001",
      "name": "Dr. Amit Sharma",
      "phone": "+91-9876543210",
      "portalAccess": {
        "username": "admin.sharma",
        "role": "CLINIC_ADMIN",
        "tempPassword": "TempPass123!"
      }
    },
    "subscription": {
      "plan": "BASIC",
      "price": 500,
      "maxPortalUsers": 2,
      "currentPortalUsers": 1,
      "nextBillingDate": "2025-03-15"
    },
    "smsStatus": {
      "sent": true,
      "message": "SMS sent successfully to +91-9876543210"
    }
  }
}

Backend Process:
1. Create clinic record
2. Create subscription record
3. Create staff record (with is_primary_admin = true)
4. Create portal_users record (with CLINIC_ADMIN role)
5. Link clinic.primary_admin_id to staff.id
6. Send SMS with credentials (if sendSMS = true)
7. Log activity
```

#### 4. Get Clinic Details
```
GET /api/superadmin/clinics/:clinicId

Response:
{
  "success": true,
  "data": {
    "clinic": {
      "id": "clinic_001",
      "name": "Dr. Sharma's Clinic",
      "address": "123 MG Road, Delhi, 110001",
      "phone": "+91-9876543210",
      "email": "contact@sharmaclinic.com",
      "status": "ACTIVE",
      "createdAt": "2025-02-10T00:00:00Z"
    },
    "admin": {
      "staffId": "staff_001",
      "name": "Dr. Amit Sharma",
      "phone": "+91-9876543210",
      "email": "amit@example.com",
      "username": "admin.sharma",
      "lastLogin": "2025-02-14T10:30:00Z"
    },
    "subscription": {
      "plan": "BASIC",
      "price": 500,
      "maxPortalUsers": 2,
      "currentPortalUsers": 2,
      "status": "ACTIVE",
      "currentPeriodStart": "2025-02-15",
      "currentPeriodEnd": "2025-03-15",
      "nextBillingDate": "2025-03-15"
    },
    "stats": {
      "totalStaff": 8,
      "portalUsers": {
        "total": 2,
        "byRole": {
          "CLINIC_ADMIN": 1,
          "DOCTOR": 1,
          "RECEPTIONIST": 0
        }
      },
      "totalPatients": 124,
      "appointmentsThisMonth": 56,
      "remindersSent": 112
    }
  }
}
```

#### 5. Update Clinic
```
PUT /api/superadmin/clinics/:clinicId

Request Body:
{
  "name": "Dr. Sharma's Advanced Clinic",
  "address": "124 MG Road",
  "city": "New Delhi",
  "phone": "+91-9876543210",
  "email": "info@sharmaclinic.com"
}

Response:
{
  "success": true,
  "data": {
    "clinic": {
      "id": "clinic_001",
      "name": "Dr. Sharma's Advanced Clinic",
      "address": "124 MG Road, New Delhi, 110001",
      "phone": "+91-9876543210",
      "email": "info@sharmaclinic.com"
    }
  }
}
```

#### 6. Suspend/Activate Clinic
```
PATCH /api/superadmin/clinics/:clinicId/status

Request Body:
{
  "status": "SUSPENDED",
  "reason": "Payment overdue"
}

Response:
{
  "success": true,
  "data": {
    "clinic": {
      "id": "clinic_001",
      "name": "Dr. Sharma's Clinic",
      "status": "SUSPENDED",
      "suspendedAt": "2025-02-15T12:00:00Z",
      "suspensionReason": "Payment overdue"
    }
  }
}

Note: When suspended, all portal users lose access immediately
```

#### 7. Delete Clinic
```
DELETE /api/superadmin/clinics/:clinicId

Query Parameters:
- confirm=true (required for safety)

Response:
{
  "success": true,
  "message": "Clinic and all associated data deleted successfully"
}

Warning: This is PERMANENT. Deletes:
- Clinic
- All staff
- All portal users
- All patients (if implemented)
- All appointments
- All activity logs
- Subscription
```

#### 8. Change Clinic Subscription Plan
```
PATCH /api/superadmin/clinics/:clinicId/subscription

Request Body:
{
  "plan": "PROFESSIONAL",
  "effectiveDate": "2025-03-01",
  "prorateCharge": true
}

Response:
{
  "success": true,
  "data": {
    "subscription": {
      "previousPlan": "BASIC",
      "newPlan": "PROFESSIONAL",
      "previousPrice": 500,
      "newPrice": 1000,
      "maxPortalUsers": 5,
      "effectiveDate": "2025-03-01",
      "nextBillingDate": "2025-04-01",
      "proratedAmount": 167
    }
  }
}
```

#### 9. Reset Clinic Admin Password
```
POST /api/superadmin/clinics/:clinicId/reset-admin-password

Request Body:
{
  "newPassword": "NewTempPass456!",
  "sendSMS": true
}

Response:
{
  "success": true,
  "data": {
    "admin": {
      "username": "admin.sharma",
      "tempPassword": "NewTempPass456!"
    },
    "smsStatus": {
      "sent": true,
      "message": "Password reset SMS sent"
    }
  }
}
```

---

### Clinic Admin APIs (Staff Management)

#### 10. Get All Staff (Clinic Admin)
```
GET /api/staff

Headers:
Authorization: Bearer <clinic_admin_token>

Query Parameters:
- role (optional): Filter by portal role - DOCTOR, RECEPTIONIST, ALL
- hasPortalAccess (optional): true, false
- status (optional): ACTIVE, INACTIVE
- search (optional): Search by name or phone

Response:
{
  "success": true,
  "data": {
    "staff": [
      {
        "id": "staff_001",
        "name": "Dr. Amit Sharma",
        "workProfile": "Clinic Owner",
        "phone": "+91-9876543210",
        "email": "amit@example.com",
        "shift": "FULL_DAY",
        "joinedDate": "2025-02-10",
        "status": "ACTIVE",
        "isPrimaryAdmin": true,
        "portalAccess": {
          "hasAccess": true,
          "username": "admin.sharma",
          "role": "CLINIC_ADMIN",
          "lastLogin": "2025-02-15T09:30:00Z",
          "isActive": true
        }
      },
      {
        "id": "staff_002",
        "name": "Dr. Priya Mehta",
        "workProfile": "Doctor",
        "phone": "+91-9823456789",
        "email": "priya@example.com",
        "shift": "MORNING",
        "joinedDate": "2025-02-11",
        "status": "ACTIVE",
        "isPrimaryAdmin": false,
        "portalAccess": {
          "hasAccess": true,
          "username": "dr.priya",
          "role": "DOCTOR",
          "lastLogin": "2025-02-15T08:00:00Z",
          "isActive": true
        }
      },
      {
        "id": "staff_003",
        "name": "Sunita Rao",
        "workProfile": "Nurse",
        "phone": "+91-9765432109",
        "email": null,
        "shift": "EVENING",
        "joinedDate": "2025-02-12",
        "status": "ACTIVE",
        "isPrimaryAdmin": false,
        "portalAccess": null
      }
    ],
    "subscription": {
      "plan": "BASIC",
      "maxPortalUsers": 2,
      "currentPortalUsers": 2,
      "availableSlots": 0
    },
    "stats": {
      "total": 8,
      "active": 8,
      "inactive": 0,
      "portalUsers": 2,
      "byRole": {
        "CLINIC_ADMIN": 1,
        "DOCTOR": 1,
        "RECEPTIONIST": 0
      }
    }
  }
}
```

#### 11. Create Staff Member
```
POST /api/staff

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "name": "Dr. Rajesh Kumar",
  "workProfile": "Doctor",
  "phone": "+91-9988776655",
  "email": "rajesh@example.com",
  "shift": "MORNING",
  "grantPortalAccess": false,
  "portalDetails": null
}

// OR with portal access:
{
  "name": "Meena Gupta",
  "workProfile": "Receptionist",
  "phone": "+91-9876541234",
  "email": "meena@example.com",
  "shift": "FULL_DAY",
  "grantPortalAccess": true,
  "portalDetails": {
    "username": "meena.reception",
    "password": "TempPass123!",
    "role": "RECEPTIONIST"
  }
}

Response:
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff_004",
      "name": "Meena Gupta",
      "workProfile": "Receptionist",
      "phone": "+91-9876541234",
      "email": "meena@example.com",
      "shift": "FULL_DAY",
      "status": "ACTIVE",
      "joinedDate": "2025-02-15",
      "portalAccess": {
        "hasAccess": true,
        "username": "meena.reception",
        "role": "RECEPTIONIST",
        "tempPassword": "TempPass123!"
      }
    },
    "subscription": {
      "currentPortalUsers": 3,
      "maxPortalUsers": 5
    }
  }
}

Validations:
1. Check portal user limit: currentPortalUsers < maxPortalUsers
2. Validate work profile → role mapping
3. Check username uniqueness (global across all clinics)
4. Check phone uniqueness (within clinic)

Error Response (Limit Reached):
{
  "success": false,
  "error": {
    "code": "PORTAL_LIMIT_REACHED",
    "message": "Portal user limit reached. Upgrade your plan.",
    "details": {
      "currentPlan": "BASIC",
      "maxPortalUsers": 2,
      "currentPortalUsers": 2,
      "upgradeRequired": true
    }
  }
}
```

#### 12. Update Staff Member
```
PUT /api/staff/:staffId

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "name": "Dr. Rajesh Kumar",
  "workProfile": "Doctor",
  "phone": "+91-9988776655",
  "email": "rajesh.new@example.com",
  "shift": "EVENING"
}

Response:
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff_004",
      "name": "Dr. Rajesh Kumar",
      "workProfile": "Doctor",
      "phone": "+91-9988776655",
      "email": "rajesh.new@example.com",
      "shift": "EVENING",
      "updatedAt": "2025-02-15T14:00:00Z"
    }
  }
}

Note: Cannot update portal access details here
Use separate endpoints for portal management
```

#### 13. Grant Portal Access
```
POST /api/staff/:staffId/portal-access

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "username": "dr.rajesh",
  "password": "TempPass123!",
  "role": "DOCTOR"
}

Response:
{
  "success": true,
  "data": {
    "portalAccess": {
      "hasAccess": true,
      "username": "dr.rajesh",
      "role": "DOCTOR",
      "tempPassword": "TempPass123!",
      "passwordResetRequired": true,
      "isActive": true,
      "createdAt": "2025-02-15T12:00:00Z"
    },
    "subscription": {
      "currentPortalUsers": 3,
      "maxPortalUsers": 5,
      "availableSlots": 2
    }
  }
}

Validations:
1. Check if staff already has portal access
2. Check portal user limit
3. Validate role matches work profile
4. Check username uniqueness
```

#### 14. Revoke Portal Access
```
DELETE /api/staff/:staffId/portal-access

Headers:
Authorization: Bearer <clinic_admin_token>

Response:
{
  "success": true,
  "data": {
    "message": "Portal access revoked successfully",
    "staff": {
      "id": "staff_004",
      "name": "Dr. Rajesh Kumar",
      "portalAccess": null
    },
    "subscription": {
      "currentPortalUsers": 2,
      "maxPortalUsers": 5,
      "availableSlots": 3
    }
  }
}

Backend Actions:
1. Set portal_users.is_active = false
2. Invalidate all sessions (increment password_version)
3. Log activity
4. Decrement portal user count
```

#### 15. Reset Staff Password
```
POST /api/staff/:staffId/reset-password

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "newPassword": "NewSecurePass123!",
  "requireChangeOnLogin": true
}

Response:
{
  "success": true,
  "data": {
    "message": "Password reset successfully",
    "username": "dr.rajesh",
    "tempPassword": "NewSecurePass123!",
    "passwordResetRequired": true
  }
}

Backend Actions:
1. Update password_hash
2. Set password_reset_required = true
3. Increment password_version (invalidates all sessions)
4. Log activity
```

#### 16. Deactivate Staff
```
PATCH /api/staff/:staffId/status

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "status": "INACTIVE",
  "reason": "RESIGNED",
  "notes": "Moving to another city"
}

Response:
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff_004",
      "name": "Dr. Rajesh Kumar",
      "status": "INACTIVE",
      "deactivatedAt": "2025-02-15T14:00:00Z",
      "deactivationReason": "RESIGNED",
      "deactivationNotes": "Moving to another city"
    },
    "subscription": {
      "currentPortalUsers": 2,
      "maxPortalUsers": 5
    }
  }
}

Backend Actions:
1. Set staff.status = 'INACTIVE'
2. If has portal access:
   - Set portal_users.is_active = false
   - Invalidate all sessions
   - Decrement portal user count
3. Log activity
```

#### 17. Reactivate Staff
```
PATCH /api/staff/:staffId/status

Headers:
Authorization: Bearer <clinic_admin_token>

Request Body:
{
  "status": "ACTIVE"
}

Response:
{
  "success": true,
  "data": {
    "staff": {
      "id": "staff_004",
      "name": "Dr. Rajesh Kumar",
      "status": "ACTIVE",
      "reactivatedAt": "2025-02-20T10:00:00Z"
    }
  }
}

Note: Portal access is NOT automatically restored
Admin must grant portal access again if needed
```

#### 18. Get Activity Logs
```
GET /api/staff/:staffId/activity-logs

Headers:
Authorization: Bearer <clinic_admin_token>

Query Parameters:
- action (optional): Filter by action type
- startDate (optional): YYYY-MM-DD
- endDate (optional): YYYY-MM-DD
- limit (optional): Default 50
- offset (optional): For pagination

Response:
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "log_001",
        "action": "LOGIN",
        "timestamp": "2025-02-15T09:30:00Z",
        "ipAddress": "103.45.67.89",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
        "details": null
      },
      {
        "id": "log_002",
        "action": "APPOINTMENT_CREATED",
        "timestamp": "2025-02-15T09:45:00Z",
        "ipAddress": "103.45.67.89",
        "entityType": "APPOINTMENT",
        "entityId": "appt_789",
        "details": {
          "patientName": "Ramesh Gupta",
          "appointmentDate": "2025-02-20T10:00:00Z"
        }
      },
      {
        "id": "log_003",
        "action": "MEDICAL_NOTE_ADDED",
        "timestamp": "2025-02-15T10:15:00Z",
        "entityType": "PATIENT",
        "entityId": "patient_456",
        "details": {
          "patientName": "Sita Devi"
        }
      }
    ],
    "pagination": {
      "total": 150,
      "limit": 50,
      "offset": 0
    }
  }
}
```

#### 19. Check Username Availability
```
GET /api/staff/check-username

Headers:
Authorization: Bearer <clinic_admin_token>

Query Parameters:
- username (required): Username to check

Response:
{
  "success": true,
  "data": {
    "username": "dr.rajesh",
    "available": true
  }
}

// OR
{
  "success": true,
  "data": {
    "username": "admin.sharma",
    "available": false,
    "message": "Username already taken"
  }
}
```

---

## UI Design Specification

### Design System

#### Colors
```css
/* Primary */
--primary: #14B8A6;           /* Teal - Main CTA */
--primary-hover: #0D9488;
--primary-light: #D5F5F0;

/* Status */
--success: #10B981;           /* Green */
--warning: #F59E0B;           /* Amber */
--error: #EF4444;             /* Red */
--info: #3B82F6;              /* Blue */

/* Role Badges */
--admin: #F59E0B;             /* Amber */
--doctor: #3B82F6;            /* Blue */
--receptionist: #10B981;      /* Green */
--nurse: #8B5CF6;             /* Purple */
--other: #6B7280;             /* Gray */

/* Neutral */
--gray-50: #F9FAFB;
--gray-100: #F3F4F6;
--gray-200: #E5E7EB;
--gray-600: #4B5563;
--gray-900: #111827;

/* Text */
--text-primary: #111827;
--text-secondary: #6B7280;
--text-disabled: #9CA3AF;
```

#### Typography
```css
/* Font Family */
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;           /* 12px */
--text-sm: 0.875rem;          /* 14px */
--text-base: 1rem;            /* 16px */
--text-lg: 1.125rem;          /* 18px */
--text-xl: 1.25rem;           /* 20px */
--text-2xl: 1.5rem;           /* 24px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;

/* Line Heights */
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

#### Spacing
```css
/* Based on 4px grid */
--space-1: 0.25rem;           /* 4px */
--space-2: 0.5rem;            /* 8px */
--space-3: 0.75rem;           /* 12px */
--space-4: 1rem;              /* 16px */
--space-5: 1.25rem;           /* 20px */
--space-6: 1.5rem;            /* 24px */
--space-8: 2rem;              /* 32px */
--space-10: 2.5rem;           /* 40px */
--space-12: 3rem;             /* 48px */
```

#### Border Radius
```css
--radius-sm: 0.25rem;         /* 4px */
--radius-md: 0.375rem;        /* 6px */
--radius-lg: 0.5rem;          /* 8px */
--radius-xl: 0.75rem;         /* 12px */
--radius-full: 9999px;
```

#### Shadows
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
```

---

### Component Specifications

#### Button Styles
```css
/* Primary Button */
.btn-primary {
  background: var(--primary);
  color: white;
  padding: 10px 20px;
  border-radius: var(--radius-lg);
  font-weight: var(--font-semibold);
  box-shadow: var(--shadow-sm);
  transition: all 0.2s;
}

.btn-primary:hover {
  background: var(--primary-hover);
  box-shadow: var(--shadow-md);
}

/* Secondary Button */
.btn-secondary {
  background: white;
  color: var(--text-primary);
  border: 1px solid var(--gray-200);
  padding: 10px 20px;
  border-radius: var(--radius-lg);
  font-weight: var(--font-medium);
}

/* Danger Button */
.btn-danger {
  background: var(--error);
  color: white;
  padding: 10px 20px;
  border-radius: var(--radius-lg);
  font-weight: var(--font-semibold);
}
```

#### Badge Styles
```css
/* Role Badges */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
}

.badge-admin {
  background: rgba(245, 158, 11, 0.1);
  color: #D97706;
}

.badge-doctor {
  background: rgba(59, 130, 246, 0.1);
  color: #2563EB;
}

.badge-receptionist {
  background: rgba(16, 185, 129, 0.1);
  color: #059669;
}

/* Status Badges */
.badge-active {
  background: rgba(16, 185, 129, 0.1);
  color: #059669;
}

.badge-inactive {
  background: rgba(239, 68, 68, 0.1);
  color: #DC2626;
}
```

#### Table Styles
```css
.table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.table th {
  background: var(--gray-50);
  padding: 12px 16px;
  text-align: left;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.table td {
  padding: 16px;
  border-top: 1px solid var(--gray-200);
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.table tr:hover td {
  background: var(--gray-50);
}
```

#### Modal Styles
```css
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 24px;
  border-bottom: 1px solid var(--gray-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  padding: 24px;
  border-top: 1px solid var(--gray-200);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
```

---

## Implementation Checklist

### Phase 1: SuperAdmin Panel (Week 1-2)

#### Backend
- [ ] Create `superadmins` table migration
- [ ] Create `clinics` table migration
- [ ] Create `subscriptions` table migration
- [ ] Implement SuperAdmin authentication
- [ ] Implement `POST /api/superadmin/auth/login`
- [ ] Implement `GET /api/superadmin/clinics`
- [ ] Implement `POST /api/superadmin/clinics` (creates clinic + admin + subscription)
- [ ] Implement `GET /api/superadmin/clinics/:id`
- [ ] Implement `PUT /api/superadmin/clinics/:id`
- [ ] Implement `PATCH /api/superadmin/clinics/:id/status` (suspend/activate)
- [ ] Implement `PATCH /api/superadmin/clinics/:id/subscription` (change plan)
- [ ] Add SMS integration for sending credentials
- [ ] Add activity logging for SuperAdmin actions

#### Frontend
- [ ] Create SuperAdmin login page
- [ ] Create SuperAdmin dashboard layout
- [ ] Build clinic list view with stats
- [ ] Build "Create Clinic" 3-step modal
- [ ] Build "Clinic Details" view
- [ ] Implement suspend/activate clinic functionality
- [ ] Add search and filter for clinics
- [ ] Add responsive design for mobile

---

### Phase 2: Clinic Admin Auth & Setup (Week 3)

#### Backend
- [ ] Create `staff` table migration
- [ ] Create `portal_users` table migration
- [ ] Implement Clinic Admin/Staff authentication
- [ ] Implement `POST /api/auth/login` (for all portal users)
- [ ] Implement `POST /api/auth/change-password`
- [ ] Implement `GET /api/auth/me` (get current user)
- [ ] Add role-based authorization middleware
- [ ] Add session management

#### Frontend
- [ ] Create clinic login page (shared by all portal users)
- [ ] Create "First Login - Change Password" flow
- [ ] Create dashboard layout for clinic users
- [ ] Implement role-based navigation
- [ ] Add logout functionality

---

### Phase 3: Staff Module (Week 4-5)

#### Backend
- [ ] Implement `GET /api/staff` (list all staff)
- [ ] Implement `POST /api/staff` (create staff)
- [ ] Implement `PUT /api/staff/:id` (update staff)
- [ ] Implement `POST /api/staff/:id/portal-access` (grant access)
- [ ] Implement `DELETE /api/staff/:id/portal-access` (revoke access)
- [ ] Implement `POST /api/staff/:id/reset-password`
- [ ] Implement `PATCH /api/staff/:id/status` (deactivate/activate)
- [ ] Implement `GET /api/staff/:id/activity-logs`
- [ ] Implement `GET /api/staff/check-username`
- [ ] Add portal user limit validation
- [ ] Add work profile → role mapping validation
- [ ] Create activity logging system

#### Frontend
- [ ] Create Staff Management page layout
- [ ] Build staff list table (desktop)
- [ ] Build staff cards (mobile)
- [ ] Implement search and filter
- [ ] Add portal user counter/progress bar
- [ ] Build "Add Staff Member" modal
- [ ] Build "Grant Portal Access" modal
- [ ] Build "Portal Limit Reached" modal
- [ ] Build "Edit Staff" modal
- [ ] Build "Reset Password" modal
- [ ] Build "Revoke Access" confirmation
- [ ] Build "Deactivate Staff" modal
- [ ] Build "Activity Logs" modal
- [ ] Add success/error toasts
- [ ] Implement action menu (···)

---

### Phase 4: Settings & Subscription (Week 6)

#### Backend
- [ ] Implement `GET /api/subscription` (current plan info)
- [ ] Implement plan upgrade request (contact SuperAdmin flow)

#### Frontend
- [ ] Create Settings page
- [ ] Build Subscription section
- [ ] Display current plan details
- [ ] Show portal user usage
- [ ] Build upgrade plan cards
- [ ] Implement "Contact to Upgrade" modal

---

### Phase 5: Testing & Polish (Week 7)

#### Testing
- [ ] Unit tests for all API endpoints
- [ ] Integration tests for key flows
- [ ] E2E tests for:
  - SuperAdmin creates clinic
  - Clinic admin logs in
  - Clinic admin adds staff
  - Clinic admin grants portal access
  - Portal limit enforcement
  - Password reset flow
  - Staff deactivation
- [ ] Load testing for concurrent users
- [ ] Security audit

#### Polish
- [ ] Add loading states for all async operations
- [ ] Add empty states (no staff, no logs, etc.)
- [ ] Implement optimistic UI updates
- [ ] Add error boundaries
- [ ] Ensure mobile responsiveness
- [ ] Add keyboard shortcuts
- [ ] Implement data export (CSV)
- [ ] Add print styles
- [ ] Optimize performance
- [ ] Fix accessibility issues

---

### Phase 6: Documentation & Deployment (Week 8)

#### Documentation
- [ ] API documentation (Swagger/Postman)
- [ ] SuperAdmin user guide
- [ ] Clinic Admin user guide
- [ ] Developer setup guide
- [ ] Database schema documentation
- [ ] Deployment guide

#### Deployment
- [ ] Set up staging environment
- [ ] Set up production environment
- [ ] Configure CI/CD pipeline
- [ ] Set up monitoring and alerts
- [ ] Create backup and recovery plan
- [ ] Test SMS integration in production
- [ ] Load production database with initial SuperAdmin

---

## Key Implementation Notes

### 1. Work Profile → Portal Role Mapping

```javascript
const WORK_PROFILE_ROLE_MAP = {
  'Clinic Owner': ['CLINIC_ADMIN'],
  'Administrator': ['CLINIC_ADMIN'],
  'Doctor': ['DOCTOR', 'CLINIC_ADMIN'], // Can choose
  'Receptionist': ['RECEPTIONIST'],
  'Front Desk': ['RECEPTIONIST'],
  'Accountant': ['RECEPTIONIST'],
  'Nurse': ['RECEPTIONIST'], // Optional: Can give basic access
  'Lab Technician': ['RECEPTIONIST'], // Optional
  'Pharmacist': ['RECEPTIONIST'], // Optional
  // Others: No portal access by default
};

// Usage
function getAvailableRoles(workProfile) {
  return WORK_PROFILE_ROLE_MAP[workProfile] || [];
}

// Validation
function validateRoleForWorkProfile(workProfile, role) {
  const availableRoles = getAvailableRoles(workProfile);
  return availableRoles.includes(role);
}
```

### 2. Portal User Limit Validation

```javascript
async function checkPortalUserLimit(clinicId) {
  const subscription = await getSubscription(clinicId);
  const currentPortalUsers = await countActivePortalUsers(clinicId);
  
  return {
    maxPortalUsers: subscription.max_portal_users,
    currentPortalUsers: currentPortalUsers,
    availableSlots: subscription.max_portal_users - currentPortalUsers,
    canAddMore: currentPortalUsers < subscription.max_portal_users
  };
}

// Usage in API
app.post('/api/staff/:id/portal-access', async (req, res) => {
  const limits = await checkPortalUserLimit(req.user.clinicId);
  
  if (!limits.canAddMore) {
    return res.status(403).json({
      error: {
        code: 'PORTAL_LIMIT_REACHED',
        message: 'Portal user limit reached',
        details: limits
      }
    });
  }
  
  // Continue with granting access...
});
```

### 3. Password Generation

```javascript
function generatePassword(length = 12) {
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghijkmnpqrstuvwxyz';
  const numbers = '23456789';
  const special = '!@#$%';
  
  const all = uppercase + lowercase + numbers + special;
  
  // Ensure at least one of each type
  let password = '';
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];
  
  // Fill the rest
  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }
  
  // Shuffle
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

// Usage
const tempPassword = generatePassword(12);
// Example output: "aB3!xY7#mN2K"
```

### 4. Session Invalidation on Password Reset

```javascript
// When password is reset:
async function resetPassword(userId, newPassword) {
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await db.query(`
    UPDATE portal_users 
    SET 
      password_hash = ?,
      password_version = password_version + 1,
      password_reset_required = true,
      updated_at = NOW()
    WHERE id = ?
  `, [hashedPassword, userId]);
  
  // All existing JWT tokens now invalid due to password_version increment
}

// JWT payload includes password_version
function createToken(user) {
  return jwt.sign({
    userId: user.id,
    clinicId: user.clinic_id,
    role: user.role,
    passwordVersion: user.password_version
  }, JWT_SECRET, { expiresIn: '7d' });
}

// Verify token middleware checks password_version
async function verifyToken(token) {
  const payload = jwt.verify(token, JWT_SECRET);
  const user = await getUser(payload.userId);
  
  if (user.password_version !== payload.passwordVersion) {
    throw new Error('Token invalidated - password changed');
  }
  
  return payload;
}
```

### 5. Activity Logging

```javascript
// Activity logging middleware
async function logActivity(req, res, next) {
  // Store original res.json
  const originalJson = res.json;
  
  // Override res.json to capture response
  res.json = function(data) {
    // Log activity asynchronously (don't block response)
    if (res.statusCode < 400) {
      setImmediate(() => {
        createActivityLog({
          portalUserId: req.user?.id,
          clinicId: req.user?.clinicId,
          action: determineAction(req),
          entityType: determineEntityType(req),
          entityId: data?.data?.id,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          details: extractRelevantDetails(req, data)
        });
      });
    }
    
    // Call original res.json
    return originalJson.call(this, data);
  };
  
  next();
}

// Determine action from request
function determineAction(req) {
  const { method, path } = req;
  
  if (path.includes('/auth/login')) return 'LOGIN';
  if (path.includes('/auth/logout')) return 'LOGOUT';
  if (path.includes('/staff') && method === 'POST') return 'STAFF_CREATED';
  if (path.includes('/portal-access') && method === 'POST') return 'PORTAL_ACCESS_GRANTED';
  if (path.includes('/portal-access') && method === 'DELETE') return 'PORTAL_ACCESS_REVOKED';
  if (path.includes('/reset-password')) return 'PASSWORD_RESET';
  if (path.includes('/appointments') && method === 'POST') return 'APPOINTMENT_CREATED';
  if (path.includes('/patients') && method === 'POST') return 'PATIENT_REGISTERED';
  
  return 'UNKNOWN';
}
```

### 6. SMS Integration

```javascript
// Using Twilio or similar
async function sendCredentialsSMS(phone, username, password, clinicName) {
  const message = `
Welcome to ClinicReminder!

Your ${clinicName} account is ready.

Login: app.clinicreminder.com/login
Username: ${username}
Password: ${password}

Change your password on first login.

Need help? WhatsApp: +91-XXXXXXXXXX
  `.trim();
  
  try {
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    });
    
    return { sent: true, message: 'SMS sent successfully' };
  } catch (error) {
    console.error('SMS failed:', error);
    return { sent: false, error: error.message };
  }
}
```

---

## Security Best Practices

### 1. Password Requirements
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character
- Cannot be same as username
- Cannot be common password (check against list)

### 2. Rate Limiting
```javascript
// Login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again later'
});

app.post('/api/auth/login', loginLimiter, loginHandler);

// Password reset
const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 resets
  message: 'Too many password reset attempts'
});
```

### 3. SQL Injection Prevention
- Always use parameterized queries
- Never concatenate user input into SQL
- Use ORM/query builder (Prisma, Knex, etc.)

### 4. XSS Prevention
- Sanitize all user input
- Use Content Security Policy headers
- Escape output in templates

### 5. CSRF Prevention
- Use CSRF tokens for state-changing operations
- Check Origin/Referer headers
- Use SameSite cookie attribute

---

## Performance Optimization

### 1. Database Indexing
Already included in schema:
- `idx_clinic_status` on staff table
- `idx_username` on portal_users table
- `idx_user_timestamp` on activity_logs table

### 2. Caching Strategy
```javascript
// Cache subscription details (rarely changes)
const subscriptionCache = new Map();

async function getSubscription(clinicId) {
  const cacheKey = `sub_${clinicId}`;
  
  if (subscriptionCache.has(cacheKey)) {
    return subscriptionCache.get(cacheKey);
  }
  
  const subscription = await db.query(
    'SELECT * FROM subscriptions WHERE clinic_id = ?',
    [clinicId]
  );
  
  subscriptionCache.set(cacheKey, subscription);
  
  // Auto-expire after 1 hour
  setTimeout(() => {
    subscriptionCache.delete(cacheKey);
  }, 60 * 60 * 1000);
  
  return subscription;
}
```

### 3. Query Optimization
```javascript
// Bad: N+1 query problem
const staff = await getStaff(clinicId);
for (const s of staff) {
  s.portalAccess = await getPortalAccess(s.id);
}

// Good: Single query with JOIN
const staff = await db.query(`
  SELECT 
    s.*,
    pu.username,
    pu.role,
    pu.last_login,
    pu.is_active
  FROM staff s
  LEFT JOIN portal_users pu ON s.id = pu.staff_id
  WHERE s.clinic_id = ?
  ORDER BY s.created_at DESC
`, [clinicId]);
```

---

## Monitoring & Alerts

### Key Metrics to Track
1. **System Health:**
   - API response times
   - Error rates
   - Database connection pool usage

2. **Business Metrics:**
   - New clinics per day/week
   - Portal user utilization per clinic
   - Average staff per clinic
   - Login success/failure rates

3. **User Behavior:**
   - Most common actions
   - Peak usage hours
   - Feature adoption rates

### Alert Thresholds
- API response time > 2 seconds
- Error rate > 5%
- Failed login attempts > 10 from same IP
- Database CPU > 80%
- Disk space < 20%

---

## Future Enhancements (Post-MVP)

### Phase 2 Features
1. **Shift Management:**
   - Visual calendar for staff shifts
   - Auto-assign appointments based on shifts
   - Conflict detection

2. **Permissions Customization:**
   - Custom roles beyond DOCTOR/RECEPTIONIST
   - Granular permissions (e.g., "can delete patients")

3. **Multi-Location Support:**
   - Clinics with multiple branches
   - Transfer staff between locations
   - Consolidated reporting

4. **Mobile App:**
   - Staff can view schedules
   - Mark attendance
   - View assigned patients

5. **Advanced Analytics:**
   - Staff performance metrics
   - Revenue per doctor
   - Patient ratings

---

## End of Documentation

This comprehensive specification covers:
✅ System architecture with 3-tier access
✅ Complete SuperAdmin panel for manual clinic onboarding
✅ Full staff module with portal access management
✅ Detailed database schema
✅ Complete API specification (19 endpoints)
✅ UI design specifications and mockups
✅ Implementation checklist with timeline
✅ Security best practices
✅ Performance optimization strategies

**Ready for development!**

Start with Phase 1 (SuperAdmin Panel) and follow the checklist sequentially.
