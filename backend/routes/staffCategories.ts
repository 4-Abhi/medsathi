import express from 'express';
import {
    getStaffCategories,
    createStaffCategory,
    updateStaffCategory,
    deleteStaffCategory
} from '../controllers/StaffCategoryController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getStaffCategories);
router.post('/', createStaffCategory);
router.put('/:id', updateStaffCategory);
router.delete('/:id', deleteStaffCategory);

export default router;
