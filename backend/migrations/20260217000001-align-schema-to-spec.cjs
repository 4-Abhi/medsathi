'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. Create Subscriptions Table
        await queryInterface.createTable('Subscriptions', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false,
                unique: true,
                references: {
                    model: 'Clinics',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            plan: {
                type: Sequelize.ENUM('BASIC', 'PROFESSIONAL', 'ENTERPRISE'),
                allowNull: false
            },
            maxPortalUsers: {
                type: Sequelize.INTEGER,
                allowNull: false
            },
            price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            status: {
                type: Sequelize.ENUM('ACTIVE', 'CANCELLED', 'EXPIRED'),
                defaultValue: 'ACTIVE'
            },
            currentPeriodStart: {
                type: Sequelize.DATE,
                allowNull: false
            },
            currentPeriodEnd: {
                type: Sequelize.DATE,
                allowNull: false
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // 2. Add columns to Staff
        await queryInterface.addColumn('Staff', 'isPrimaryAdmin', {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        });

        // 3. Add primaryAdminId to Clinics
        await queryInterface.addColumn('Clinics', 'primaryAdminId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
                model: 'Staff',
                key: 'id'
            }
        });

        // 4. Update Clinic status ENUM and plan ENUM (Standardizing)
        // Since SQLite/MySQL handle ENUM changes differently, we'll focus on the columns availability.
        // Existing Clinics already has 'status' and 'plan'. 
        // We'll leave the ENUM as is for now if it exists, or just ensure the logic handles uppercase.
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('Clinics', 'primaryAdminId');
        await queryInterface.removeColumn('Staff', 'isPrimaryAdmin');
        await queryInterface.dropTable('Subscriptions');
    }
};
