import express from 'express';
import { authenticate } from '../middleware/auth.js';
import * as DashboardController from '../controllers/DashboardController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', DashboardController.getDashboardData);
router.get('/stats', DashboardController.getDashboardData); // Keep for compatibility

export default router;
