'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('Users', [{
            id: uuidv4(),
            name: 'Super Admin',
            email: 'superadmin@clinic.com',
            passwordHash: '$2a$10$1.kLx5CQ36dRkqj91bpOVOMm1XWqlDRxOR5ADW31vjNKjTxG34aZa', // admin123
            role: 'SUPER_ADMIN',
            clinicId: null,
            isActive: true,
            lastLogin: null,
            createdAt: new Date(),
            updatedAt: new Date()
        }], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('Users', { email: 'superadmin@clinic.com' }, {});
    }
};
