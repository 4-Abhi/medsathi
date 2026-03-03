const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function createTestUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- STARTING TEST USER CREATION ---');

        const clinicId = '3525520a-285c-4445-abbe-35d7249a7f81';
        const docCategoryId = '42f94816-58f7-4f6f-a412-e5192f5381cb'; // Dentist (DOCTOR)
        const recepCategoryId = '926ac1ab-a1d4-4283-99dc-e8cfef3104f0'; // Receptionist (RECEPTIONIST)
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);
        const now = new Date();

        const testUsers = [
            {
                username: 'testdoctor',
                name: 'Test Doctor',
                email: 'doctor@test.com',
                phone: '9999999991',
                role: 'DOCTOR',
                categoryId: docCategoryId
            },
            {
                username: 'testreceptionist',
                name: 'Test Receptionist',
                email: 'receptionist@test.com',
                phone: '9999999992',
                role: 'RECEPTIONIST',
                categoryId: recepCategoryId
            }
        ];

        for (const user of testUsers) {
            console.log(`Creating ${user.role}: ${user.username}...`);

            // Check if user already exists
            const [existing] = await connection.execute('SELECT id FROM Users WHERE username = ?', [user.username]);
            if (existing.length > 0) {
                console.log(`User ${user.username} already exists. Skipping.`);
                continue;
            }

            const staffId = uuidv4();
            const userId = uuidv4();

            // 1. Create Staff
            await connection.execute(
                'INSERT INTO Staff (id, clinicId, name, phone, email, shift, joinedDate, status, createdAt, updatedAt, isPrimaryAdmin, staffCategoryId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [staffId, clinicId, user.name, user.phone, user.email, 'FULL_DAY', now, 'ACTIVE', now, now, 0, user.categoryId]
            );

            // 2. Create User
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion, name, email, phone, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [userId, clinicId, staffId, user.username, hashedPassword, user.role, 1, 0, 1, user.name, user.email, user.phone, now, now]
            );

            console.log(`Created ${user.role}: ${user.username}`);
        }

        console.log('--- TEST USER CREATION SUCCESSFUL ---');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

createTestUsers();
