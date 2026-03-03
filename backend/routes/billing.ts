import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import * as BillingController from '../controllers/BillingController.js';

const router = express.Router();

router.use(authenticate);

// Stats for billing dashboard
router.get('/dashboard', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), BillingController.getBillingStats);

// Invoice management
router.get('/', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST', 'DOCTOR']), BillingController.getInvoices);
router.get('/:id', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST', 'DOCTOR']), BillingController.getInvoice);
router.post('/', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), BillingController.createInvoice);
router.patch('/:id/payment', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), BillingController.updatePayment);
router.delete('/:id', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), BillingController.voidInvoice);

export default router;
