'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('Invoices', 'billingName', {
            type: Sequelize.STRING,
            allowNull: true,
            after: 'patientId'
        });
        await queryInterface.addColumn('Invoices', 'billingPhone', {
            type: Sequelize.STRING,
            allowNull: true,
            after: 'billingName'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('Invoices', 'billingName');
        await queryInterface.removeColumn('Invoices', 'billingPhone');
    }
};
