'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('Appointments', {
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
            appointmentDate: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            appointmentTime: {
                type: Sequelize.TIME,
                allowNull: false
            },
            status: {
                type: Sequelize.ENUM('scheduled', 'completed', 'cancelled'),
                defaultValue: 'scheduled'
            },
            purpose: {
                type: Sequelize.STRING
            },
            doctorName: {
                type: Sequelize.STRING
            },
            shouldRemind: {
                type: Sequelize.BOOLEAN,
                defaultValue: true
            },
            reminderStatus: {
                type: Sequelize.ENUM('scheduled', 'sent', 'failed', 'disabled'),
                defaultValue: 'scheduled'
            },
            reminderMethod: {
                type: Sequelize.ENUM('SMS', 'WhatsApp'),
                defaultValue: 'SMS'
            },
            reminderLeadTime: {
                type: Sequelize.STRING,
                defaultValue: '24 hours before'
            },
            reminderSent: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            UserId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            PatientId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'Patients',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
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

        await queryInterface.addIndex('Appointments', ['clinicId']);
        await queryInterface.addIndex('Appointments', ['appointmentDate']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('Appointments');
    }
};
