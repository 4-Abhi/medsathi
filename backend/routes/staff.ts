import express from 'express';
import * as StaffController from '../controllers/StaffController.js';
import * as ActivityLogController from '../controllers/ActivityLogController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { checkPortalLimit } from '../middleware/planLimitMiddleware.js';

const router = express.Router();

router.use(authenticate);

// List and Detail access for all authenticated clinic staff
router.get('/', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST', 'DOCTOR']), StaffController.getStaff);
router.get('/doctors', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST', 'DOCTOR']), StaffController.getDoctors);
router.get('/:id', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST', 'DOCTOR']), StaffController.getStaffById);

// Administrative actions restricted to CLINIC_ADMIN
router.post('/', requireRole(['CLINIC_ADMIN']), StaffController.createStaff);
router.put('/:id', requireRole(['CLINIC_ADMIN']), StaffController.updateStaff);
router.patch('/:id/status', requireRole(['CLINIC_ADMIN']), StaffController.updateStaffStatus);

// Portal Access Management
router.post('/:id/portal-access', requireRole(['CLINIC_ADMIN']), checkPortalLimit, StaffController.grantPortalAccess);
router.delete('/:id/portal-access', requireRole(['CLINIC_ADMIN']), StaffController.revokePortalAccess);
router.post('/:id/reset-password', requireRole(['CLINIC_ADMIN']), StaffController.resetPortalPassword);

// Activity Logs
router.get('/:id/activity-logs', requireRole(['CLINIC_ADMIN']), ActivityLogController.getActivityLogsByStaff);


export default router;
