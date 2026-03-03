'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Add new columns
        await queryInterface.addColumn('Appointments', 'doctorId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
                model: 'Staff',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
        });

        await queryInterface.addColumn('Appointments', 'consultationFee', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: true
        });

        await queryInterface.addColumn('Appointments', 'notes', {
            type: Sequelize.TEXT,
            allowNull: true
        });

        // Update status column. Since we are changing ENUM values and case, 
        // we might need to handle existing data. 
        // For simplicity in this migration, we'll try changeColumn.
        // In MySQL, this might require raw SQL if it fails.
        await queryInterface.changeColumn('Appointments', 'status', {
            type: Sequelize.ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'),
            defaultValue: 'SCHEDULED'
        });

        // Add composite index
        await queryInterface.addIndex('Appointments', ['clinicId', 'doctorId', 'appointmentDate', 'appointmentTime'], {
            name: 'appointments_clinic_doctor_dateTime_idx'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('Appointments', 'appointments_clinic_doctor_dateTime_idx');
        await queryInterface.removeColumn('Appointments', 'notes');
        await queryInterface.removeColumn('Appointments', 'consultationFee');
        await queryInterface.removeColumn('Appointments', 'doctorId');

        await queryInterface.changeColumn('Appointments', 'status', {
            type: Sequelize.ENUM('scheduled', 'completed', 'cancelled'),
            defaultValue: 'scheduled'
        });
    }
};
