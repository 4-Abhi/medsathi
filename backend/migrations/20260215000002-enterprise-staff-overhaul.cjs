'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. Create Staff Table
        await queryInterface.createTable('Staff', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'Clinics',
                    key: 'id'
                }
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            workProfile: {
                type: Sequelize.STRING,
                allowNull: false
            },
            phone: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true
            },
            email: {
                type: Sequelize.STRING,
                allowNull: true
            },
            shift: {
                type: Sequelize.ENUM('MORNING', 'EVENING', 'NIGHT', 'FULL_DAY'),
                allowNull: false,
                defaultValue: 'FULL_DAY'
            },
            joinedDate: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            status: {
                type: Sequelize.ENUM('ACTIVE', 'INACTIVE'),
                defaultValue: 'ACTIVE'
            },
            deactivatedAt: {
                type: Sequelize.DATE,
                allowNull: true
            },
            deactivationReason: {
                type: Sequelize.TEXT,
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

        // 2. Modify Clinics Table (Limits)
        await queryInterface.addColumn('Clinics', 'maxPortalUsers', {
            type: Sequelize.INTEGER,
            defaultValue: 2
        });

        // Update Enums for plan
        // Note: SQL Dialect specific, usually ENUMs need care.
        // In SQLite it doesn't matter much, but for proper MySQL:
        // This is a simplified version.

        // 3. Create ActivityLogs Table
        await queryInterface.createTable('ActivityLogs', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true
            },
            portalUserId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                }
            },
            action: {
                type: Sequelize.STRING,
                allowNull: false
            },
            entityType: {
                type: Sequelize.STRING,
                allowNull: true
            },
            entityId: {
                type: Sequelize.STRING,
                allowNull: true
            },
            ipAddress: {
                type: Sequelize.STRING,
                allowNull: true
            },
            userAgent: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            details: {
                type: Sequelize.JSON,
                allowNull: true
            },
            timestamp: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // 4. Transform Users into PortalUsers
        // Add columns first
        await queryInterface.addColumn('Users', 'staffId', {
            type: Sequelize.UUID,
            allowNull: true, // Initially null to allow migration
            references: {
                model: 'Staff',
                key: 'id'
            }
        });
        await queryInterface.addColumn('Users', 'username', {
            type: Sequelize.STRING,
            allowNull: true, // Initially null
            unique: true
        });
        await queryInterface.addColumn('Users', 'passwordResetRequired', {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        });
        await queryInterface.addColumn('Users', 'passwordVersion', {
            type: Sequelize.INTEGER,
            defaultValue: 1
        });

        // Data Migration logic would go here in a real scenario to map name/email/phone to Staff table.
        // For this implementation, we will assume a fresh start or manual cleanup for existing users.

        // Remove old columns
        // WARNING: Destroying data. In a real migration we'd copy it to Staff table first.
        // await queryInterface.removeColumn('Users', 'name');
        // await queryInterface.removeColumn('Users', 'phone');
        // await queryInterface.removeColumn('Users', 'designation');
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('ActivityLogs');
        await queryInterface.removeColumn('Users', 'staffId');
        await queryInterface.removeColumn('Users', 'username');
        await queryInterface.removeColumn('Users', 'passwordResetRequired');
        await queryInterface.removeColumn('Users', 'passwordVersion');
        await queryInterface.removeColumn('Clinics', 'maxPortalUsers');
        await queryInterface.dropTable('Staff');
    }
};
