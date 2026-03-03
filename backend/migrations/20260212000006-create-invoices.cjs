'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('Invoices', {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4
            },
            clinicId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: { model: 'Clinics', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            patientId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: { model: 'Patients', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            appointmentId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: { model: 'Appointments', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            invoiceNumber: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true
            },
            totalAmount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0
            },
            paidAmount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0
            },
            status: {
                type: Sequelize.ENUM('pending', 'paid', 'partially_paid', 'cancelled'),
                defaultValue: 'pending'
            },
            dueDate: {
                type: Sequelize.DATE,
                allowNull: false
            },
            notes: {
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

        await queryInterface.addIndex('Invoices', ['clinicId']);
        await queryInterface.addIndex('Invoices', ['patientId']);
        await queryInterface.addIndex('Invoices', ['status']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('Invoices');
    }
};
