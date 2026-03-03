import { ActivityLog } from '../models/index.js';

export const logActivity = async ({
    portalUserId,
    action,
    entityType,
    entityId,
    ipAddress,
    userAgent,
    details
}: {
    portalUserId: string;
    action: string;
    entityType?: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: any;
}) => {
    try {
        await ActivityLog.create({
            portalUserId,
            action,
            entityType,
            entityId,
            ipAddress,
            userAgent,
            details: details ? JSON.stringify(details) : undefined,
            timestamp: new Date()
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
        // We don't throw error here to avoid breaking the main request flow
    }
};
