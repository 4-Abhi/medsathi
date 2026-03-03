'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // 1. Add specialization column to Staff table
        await queryInterface.addColumn('Staff', 'specialization', {
            type: Sequelize.STRING,
            allowNull: true
        });

        // 2. Data Migration
        // Fetch all categories with defaultPortalRole = 'DOCTOR'
        const [doctorCategories] = await queryInterface.sequelize.query(
            "SELECT id, clinicId, name FROM StaffCategories WHERE defaultPortalRole = 'DOCTOR'"
        );

        const clinicGroups = {};
        doctorCategories.forEach(cat => {
            if (!clinicGroups[cat.clinicId]) {
                clinicGroups[cat.clinicId] = [];
            }
            clinicGroups[cat.clinicId].push(cat);
        });

        for (const clinicId in clinicGroups) {
            const categories = clinicGroups[clinicId];

            // Check if a broad "Doctor" category already exists for this clinic
            let broadDoctorCategory = categories.find(c => c.name.toLowerCase() === 'doctor');

            if (!broadDoctorCategory) {
                // Create a broad "Doctor" category
                const id = uuidv4();
                await queryInterface.sequelize.query(
                    `INSERT INTO StaffCategories (id, clinicId, name, description, defaultPortalRole, isSystem, createdAt, updatedAt) 
                     VALUES (?, ?, 'Doctor', 'General doctor category', 'DOCTOR', true, NOW(), NOW())`,
                    {
                        replacements: [id, clinicId]
                    }
                );
                broadDoctorCategory = { id, clinicId, name: 'Doctor' };
            }

            // Move staff from specific doctor categories to the broad one
            for (const cat of categories) {
                if (cat.id === broadDoctorCategory.id) continue;

                // Update staff: set category to broad Doctor and specialization to old category name
                await queryInterface.sequelize.query(
                    `UPDATE Staff SET staffCategoryId = ?, specialization = ? WHERE staffCategoryId = ?`,
                    {
                        replacements: [broadDoctorCategory.id, cat.name, cat.id]
                    }
                );

                // Delete the specific category
                await queryInterface.sequelize.query(
                    `DELETE FROM StaffCategories WHERE id = ?`,
                    {
                        replacements: [cat.id]
                    }
                );
            }
        }
    },

    down: async (queryInterface, Sequelize) => {
        // This is tricky to reverse perfectly because we lose which specialization was originally a separate category.
        // However, we can try to restore categories based on non-null specializations for doctors.

        const [doctorsWithSpecialization] = await queryInterface.sequelize.query(
            `SELECT s.id, s.clinicId, s.specialization, s.staffCategoryId, sc.name as categoryName 
             FROM Staff s 
             JOIN StaffCategories sc ON s.staffCategoryId = sc.id 
             WHERE s.specialization IS NOT NULL AND sc.defaultPortalRole = 'DOCTOR'`
        );

        for (const doctor of doctorsWithSpecialization) {
            // Check if a category with this specialization name exists
            const [existingCats] = await queryInterface.sequelize.query(
                `SELECT id FROM StaffCategories WHERE clinicId = ? AND name = ?`,
                {
                    replacements: [doctor.clinicId, doctor.specialization]
                }
            );

            let categoryId;
            if (existingCats.length > 0) {
                categoryId = existingCats[0].id;
            } else {
                categoryId = uuidv4();
                await queryInterface.sequelize.query(
                    `INSERT INTO StaffCategories (id, clinicId, name, description, defaultPortalRole, isSystem, createdAt, updatedAt) 
                     VALUES (?, ?, ?, '', 'DOCTOR', false, NOW(), NOW())`,
                    {
                        replacements: [categoryId, doctor.clinicId, doctor.specialization]
                    }
                );
            }

            // Point doctor back to specific category
            await queryInterface.sequelize.query(
                `UPDATE Staff SET staffCategoryId = ? WHERE id = ?`,
                {
                    replacements: [categoryId, doctor.id]
                }
            );
        }

        // Remove specialization column
        await queryInterface.removeColumn('Staff', 'specialization');
    }
};
