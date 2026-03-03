import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import * as AppointmentController from '../controllers/AppointmentController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', AppointmentController.getAppointments);
router.post('/', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), AppointmentController.createAppointment);
router.patch('/:id/status', AppointmentController.updateAppointmentStatus);
router.patch('/:id/reschedule', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), AppointmentController.rescheduleAppointment);

export default router;
