'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. Add defaultAppointmentDuration to ClinicSettings
        await queryInterface.addColumn('ClinicSettings', 'defaultAppointmentDuration', {
            type: Sequelize.INTEGER,
            defaultValue: 30,
            allowNull: false
        });

        // 2. Add duration and endTime to Appointments
        await queryInterface.addColumn('Appointments', 'duration', {
            type: Sequelize.INTEGER,
            defaultValue: 30,
            allowNull: false
        });

        await queryInterface.addColumn('Appointments', 'endTime', {
            type: Sequelize.TIME,
            allowNull: true
        });

        // 3. Backfill existing appointments
        // We can use a simple UPDATE since it's a small app
        // We'll calculate endTime based on appointmentTime + 30 mins
        // In MySQL: DATE_ADD(appointmentTime, INTERVAL 30 MINUTE)
        await queryInterface.sequelize.query(`
      UPDATE Appointments 
      SET duration = 30, 
          endTime = TIME(DATE_ADD(CAST(CONCAT('2000-01-01 ', appointmentTime) AS DATETIME), INTERVAL 30 MINUTE))
      WHERE endTime IS NULL
    `);

        // Make endTime NOT NULL after backfill
        await queryInterface.changeColumn('Appointments', 'endTime', {
            type: Sequelize.TIME,
            allowNull: false
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('Appointments', 'endTime');
        await queryInterface.removeColumn('Appointments', 'duration');
        await queryInterface.removeColumn('ClinicSettings', 'defaultAppointmentDuration');
    }
};
