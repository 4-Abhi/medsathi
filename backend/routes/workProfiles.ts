import express from 'express';
import { getWorkProfiles, createWorkProfile } from '../controllers/WorkProfileController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getWorkProfiles);
router.post('/', createWorkProfile);

export default router;
