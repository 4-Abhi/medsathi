'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('Appointments', 'cancellationReason', {
            type: Sequelize.STRING,
            allowNull: true,
            after: 'status'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('Appointments', 'cancellationReason');
    }
};
