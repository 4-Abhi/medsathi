'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // 1. Create StaffCategories table
        await queryInterface.createTable('StaffCategories', {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'Clinics',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            description: {
                type: Sequelize.STRING,
                allowNull: true
            },
            defaultPortalRole: {
                type: Sequelize.ENUM('DOCTOR', 'RECEPTIONIST'),
                allowNull: true
            },
            isSystem: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE
            }
        });

        // Add unique constraint for clinicId and name
        await queryInterface.addIndex('StaffCategories', ['clinicId', 'name'], {
            unique: true
        });

        // 2. Add staffCategoryId to Staff table
        await queryInterface.addColumn('Staff', 'staffCategoryId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
                model: 'StaffCategories',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
        });

        // 3. Data Migration
        // Get all distinct clinicId, workProfile from Staff
        const [staffRecords] = await queryInterface.sequelize.query(
            'SELECT DISTINCT clinicId, workProfile FROM Staff WHERE workProfile IS NOT NULL'
        );

        // Get any existing work profiles from the old table
        const [oldWorkProfiles] = await queryInterface.sequelize.query(
            'SELECT clinicId, name, description FROM WorkProfiles'
        );

        const categoriesMap = new Map(); // clinicId:name -> categoryId

        // Helper to insert and track categories
        const insertCategory = async (clinicId, name, description) => {
            const key = `${clinicId}:${name}`;
            if (categoriesMap.has(key)) return;

            const id = crypto.randomUUID();
            await queryInterface.sequelize.query(
                `INSERT INTO StaffCategories (id, clinicId, name, description, isSystem, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
                {
                    replacements: [id, clinicId, name, description || '', false]
                }
            );
            categoriesMap.set(key, id);
        };

        // Note: Node.js 14.17+ has crypto.randomUUID. 
        // If not, we can use a simpler fallback or require uuid.
        const crypto = require('crypto');

        // First, migrate from WorkProfiles table (more descriptive)
        for (const wp of oldWorkProfiles) {
            await insertCategory(wp.clinicId, wp.name, wp.description);
        }

        // Then, migrate from Staff records that might not be in WorkProfiles
        for (const record of staffRecords) {
            await insertCategory(record.clinicId, record.workProfile, '');
        }

        // 4. Update Staff table with staffCategoryId
        for (const [key, id] of categoriesMap.entries()) {
            const [clinicId, name] = key.split(':');
            await queryInterface.sequelize.query(
                'UPDATE Staff SET staffCategoryId = ? WHERE clinicId = ? AND workProfile = ?',
                {
                    replacements: [id, clinicId, name]
                }
            );
        }

        // 5. Clean up
        // Remove workProfile column from Staff
        await queryInterface.removeColumn('Staff', 'workProfile');

        // Drop WorkProfiles table
        await queryInterface.dropTable('WorkProfiles');
    },

    down: async (queryInterface, Sequelize) => {
        // 1. Add back workProfile column to Staff
        await queryInterface.addColumn('Staff', 'workProfile', {
            type: Sequelize.STRING,
            allowNull: true
        });

        // 2. Map back names
        await queryInterface.sequelize.query(`
      UPDATE Staff 
      SET workProfile = (SELECT name FROM StaffCategories WHERE id = Staff.staffCategoryId)
    `);

        // 3. Remove staffCategoryId
        await queryInterface.removeColumn('Staff', 'staffCategoryId');

        // 4. Recreate WorkProfiles table (optional but good for reversibility)
        await queryInterface.createTable('WorkProfiles', {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            description: {
                type: Sequelize.STRING,
                allowNull: true
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE
            }
        });

        // 5. Drop StaffCategories table
        await queryInterface.dropTable('StaffCategories');
    }
};
