import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import * as PatientController from '../controllers/PatientController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', PatientController.getPatients);
router.get('/search', PatientController.searchPatientByPhone);
router.post('/', requireRole(['CLINIC_ADMIN', 'RECEPTIONIST']), PatientController.createPatient);
router.get('/:id', PatientController.getPatient);
router.put('/:id', PatientController.updatePatient);

export default router;
