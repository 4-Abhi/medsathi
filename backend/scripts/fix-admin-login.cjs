const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function fixLogin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- STARTING ADMIN LOGIN REPAIR ---');

        const clinicId = '3525520a-285c-4445-abbe-35d7249a7f81';
        const staffCategoryId = '926ac1ab-a1d4-4283-99dc-e8cfef3104f0';
        const username = 'admin_username';
        const password = 'password123';
        const hashedPass = await bcrypt.hash(password, 10);
        const now = new Date();

        // 1. Ensure Staff exists
        const [staffRows] = await connection.execute('SELECT id FROM Staff WHERE clinicId = ? AND name = "Clinic Admin"', [clinicId]);
        let staffId;
        if (staffRows.length === 0) {
            staffId = uuidv4();
            console.log('Creating Staff member...');
            await connection.execute(
                'INSERT INTO Staff (id, clinicId, name, staffCategoryId, phone, email, shift, status, joinedDate, createdAt, updatedAt, isPrimaryAdmin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [staffId, clinicId, 'Clinic Admin', staffCategoryId, '1111111111', 'admin@example.com', 'FULL_DAY', 'ACTIVE', now, now, now, 1]
            );
        } else {
            staffId = staffRows[0].id;
            console.log('Found existing Staff member.');
        }

        // 2. Ensure User exists
        const [userRows] = await connection.execute('SELECT id FROM Users WHERE username = ?', [username]);
        if (userRows.length === 0) {
            const userId = uuidv4();
            console.log('Creating User account...');
            // Note: Schema includes name/email/phone as legacy columns, we'll fill them too
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion, name, email, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [userId, clinicId, staffId, username, hashedPass, 'CLINIC_ADMIN', 1, 0, 1, 'Clinic Admin', 'admin@example.com', now, now]
            );
        } else {
            const userId = userRows[0].id;
            console.log('Updating existing User account...');
            await connection.execute(
                'UPDATE Users SET passwordHash = ?, staffId = ?, clinicId = ?, isActive = 1, updatedAt = ? WHERE id = ?',
                [hashedPass, staffId, clinicId, now, userId]
            );
        }

        console.log('--- REPAIR SUCCESSFUL ---');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

fixLogin();
