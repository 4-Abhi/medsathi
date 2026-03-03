'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Add unique constraints to name, email, and phone
        await queryInterface.addIndex('Clinics', ['name'], {
            unique: true,
            name: 'unique_clinic_name'
        });
        await queryInterface.addIndex('Clinics', ['email'], {
            unique: true,
            name: 'unique_clinic_email'
        });
        await queryInterface.addIndex('Clinics', ['phone'], {
            unique: true,
            name: 'unique_clinic_phone'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('Clinics', 'unique_clinic_name');
        await queryInterface.removeIndex('Clinics', 'unique_clinic_email');
        await queryInterface.removeIndex('Clinics', 'unique_clinic_phone');
    }
};
