import { UserRole } from './index';

export type StaffShift = 'MORNING' | 'EVENING' | 'NIGHT' | 'FULL_DAY';
export type StaffStatus = 'ACTIVE' | 'INACTIVE';

export interface StaffCategory {
    id: string;
    clinicId: string;
    name: string;
    description?: string;
    defaultPortalRole?: UserRole | null;
    isSystem: boolean;
}

export interface PortalUser {
    id: string;
    username: string;
    role: UserRole;
    isActive: boolean;
    lastLogin?: string;
    passwordResetRequired: boolean;
}

export interface StaffMember {
    id: string;
    clinicId: string;
    name: string;
    staffCategoryId: string;
    StaffCategory?: StaffCategory;
    specialization?: string | null;
    phone: string;
    email?: string;
    shift: StaffShift;
    joinedDate: string;
    status: StaffStatus;
    deactivatedAt?: string;
    deactivationReason?: string;
    User?: PortalUser | null;
}

export interface StaffStats {
    total: number;
    doctors: number;
    receptionists: number;
    activePortalUsers: number;
}

export interface SubscriptionInfo {
    plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    maxPortalUsers: number;
    currentPortalUsers: number;
}

export interface StaffResponse {
    staff: StaffMember[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
    subscription: SubscriptionInfo;
    stats: StaffStats;
}

export interface StaffFilters {
    role?: string;
    hasPortalAccess?: boolean;
    status?: string | 'All';
    search?: string;
    portalRole?: UserRole;
    page?: number;
    limit?: number;
}

export interface ActivityLog {
    id: number;
    portalUserId: string;
    action: string;
    entityType?: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: any;
    timestamp: string;
}

export interface ActivityLogsResponse {
    logs: ActivityLog[];
    pagination: {
        total: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}
