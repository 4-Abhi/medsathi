import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import * as ClinicController from '../controllers/ClinicController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole(['SUPER_ADMIN']), ClinicController.getClinics);
router.get('/:id', requireRole(['SUPER_ADMIN']), ClinicController.getClinicById);
router.post('/', requireRole(['SUPER_ADMIN']), ClinicController.createClinic);
router.put('/:id', requireRole(['SUPER_ADMIN']), ClinicController.updateClinic);
router.put('/:id/status', requireRole(['SUPER_ADMIN']), ClinicController.updateClinicStatus);
router.get('/:id/billing', requireRole(['SUPER_ADMIN']), ClinicController.getClinicBilling);
router.post('/:id/billing', requireRole(['SUPER_ADMIN']), ClinicController.recordClinicPayment);

export default router;
