import { Response } from 'express';
import { AuthRequest } from '../types.js';
import { StaffCategory, Staff } from '../models/index.js';

export const getStaffCategories = async (req: AuthRequest, res: Response) => {
    try {
        const { clinicId } = req.user!;
        const categories = await StaffCategory.findAll({
            where: { clinicId: clinicId! },
            order: [['name', 'ASC']]
        });
        res.json(categories);
    } catch (error: any) {
        console.error('Get Staff Categories Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch staff categories' });
    }
};

export const createStaffCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { clinicId, role } = req.user!;
        if (role !== 'CLINIC_ADMIN') {
            return res.status(403).json({ error: 'Only clinic admins can manage categories' });
        }

        const { name, description, defaultPortalRole } = req.body;

        const category = await StaffCategory.create({
            clinicId: clinicId!,
            name: name as string,
            description: (description as string) || '',
            defaultPortalRole: (defaultPortalRole as 'DOCTOR' | 'RECEPTIONIST' | null) || null,
            isSystem: false
        });

        res.status(201).json(category);
    } catch (error: any) {
        console.error('Create Staff Category Error:', error.message);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'A category with this name already exists' });
        }
        res.status(500).json({ error: 'Failed to create staff category' });
    }
};

export const updateStaffCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { clinicId, role } = req.user!;
        if (role !== 'CLINIC_ADMIN') {
            return res.status(403).json({ error: 'Only clinic admins can manage categories' });
        }

        const { id } = req.params;
        const { name, description, defaultPortalRole } = req.body;

        const category = await StaffCategory.findOne({ where: { id, clinicId: clinicId! } });
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        await category.update({
            name,
            description,
            defaultPortalRole: defaultPortalRole || null
        });

        res.json(category);
    } catch (error: any) {
        console.error('Update Staff Category Error:', error.message);
        res.status(500).json({ error: 'Failed to update staff category' });
    }
};

export const deleteStaffCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { clinicId, role } = req.user!;
        if (role !== 'CLINIC_ADMIN') {
            return res.status(403).json({ error: 'Only clinic admins can manage categories' });
        }

        const { id } = req.params;

        // Check if category is used by staff
        const staffCount = await Staff.count({ where: { staffCategoryId: id } });
        if (staffCount > 0) {
            return res.status(400).json({ error: 'Cannot delete category as it is currently assigned to staff members' });
        }

        const category = await StaffCategory.findOne({ where: { id, clinicId: clinicId! } });
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        await category.destroy();
        res.status(204).send();
    } catch (error: any) {
        console.error('Delete Staff Category Error:', error.message);
        res.status(500).json({ error: 'Failed to delete staff category' });
    }
};
