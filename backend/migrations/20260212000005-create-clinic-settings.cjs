'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('ClinicSettings', {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false,
                unique: true,
                references: {
                    model: 'Clinics',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            address: {
                type: Sequelize.TEXT
            },
            logoUrl: {
                type: Sequelize.STRING
            },
            defaultShouldRemind: {
                type: Sequelize.BOOLEAN,
                defaultValue: true
            },
            defaultReminderTiming: {
                type: Sequelize.STRING,
                defaultValue: '24 hours before'
            },
            defaultReminderMethod: {
                type: Sequelize.ENUM('SMS', 'WhatsApp'),
                defaultValue: 'SMS'
            },
            messageTemplate: {
                type: Sequelize.TEXT,
                defaultValue: 'Hello {{patient_name}}, this is a reminder for your appointment with {{doctor_name}} on {{date}} at {{time}}. See you soon!'
            },
            smsProvider: {
                type: Sequelize.STRING,
                defaultValue: 'Twilio'
            },
            smsApiKey: {
                type: Sequelize.STRING
            },
            smsConfigured: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            currentPlan: {
                type: Sequelize.STRING,
                defaultValue: 'Starter'
            },
            usageLimit: {
                type: Sequelize.INTEGER,
                defaultValue: 100
            },
            usageCurrent: {
                type: Sequelize.INTEGER,
                defaultValue: 0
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

        await queryInterface.addIndex('ClinicSettings', ['clinicId']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('ClinicSettings');
    }
};
