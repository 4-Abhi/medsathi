import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import * as SettingController from '../controllers/SettingController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole(['CLINIC_ADMIN']), SettingController.getSettings);
router.put('/', requireRole(['CLINIC_ADMIN']), SettingController.updateSettings);

export default router;
