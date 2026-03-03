const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function fullRepair() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- STARTING REFINED DATABASE REPAIR ---');

        const [clinics] = await connection.execute('SELECT id FROM Clinics LIMIT 1');
        if (clinics.length === 0) {
            console.error('No clinics found.');
            return;
        }
        const defaultClinicId = clinics[0].id;

        const hashedPass = await bcrypt.hash('Password@123', 10);
        const adminHashedPass = await bcrypt.hash('password123', 10);

        // 1. Repair Super Admin
        console.log('Fixing Super Admin...');
        const [superAdmins] = await connection.execute('SELECT id, staffId FROM Users WHERE role = "SUPER_ADMIN"');
        let superAdminId, superStaffId;

        if (superAdmins.length === 0) {
            superAdminId = uuidv4();
            superStaffId = uuidv4();
            await connection.execute(
                'INSERT INTO Staff (id, clinicId, name, workProfile, phone, shift, status, joinedDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [superStaffId, defaultClinicId, 'System Admin', 'System', '0000000000', 'FULL_DAY', 'ACTIVE', new Date()]
            );
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [superAdminId, defaultClinicId, superStaffId, 'superadmin', hashedPass, 'SUPER_ADMIN', 1, 0, 1]
            );
        } else {
            superAdminId = superAdmins[0].id;
            superStaffId = superAdmins[0].staffId || uuidv4();

            const [staffExists] = await connection.execute('SELECT id FROM Staff WHERE id = ?', [superStaffId]);
            if (staffExists.length === 0) {
                await connection.execute(
                    'INSERT INTO Staff (id, clinicId, name, workProfile, phone, shift, status, joinedDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [superStaffId, defaultClinicId, 'System Admin', 'System', '0000000000', 'FULL_DAY', 'ACTIVE', new Date()]
                );
            }

            await connection.execute(
                'UPDATE Users SET username = ?, passwordHash = ?, staffId = ?, clinicId = ?, isActive = 1 WHERE id = ?',
                ['superadmin', hashedPass, superStaffId, defaultClinicId, superAdminId]
            );
        }

        // 2. Repair Clinic Admin
        console.log('Fixing Clinic Admin (admin_username)...');
        const [admins] = await connection.execute('SELECT id, staffId FROM Users WHERE role = "CLINIC_ADMIN"');
        if (admins.length > 0) {
            const adminId = admins[0].id;
            const staffId = admins[0].staffId || uuidv4();

            const [staffExists] = await connection.execute('SELECT id FROM Staff WHERE id = ?', [staffId]);
            if (staffExists.length === 0) {
                await connection.execute(
                    'INSERT INTO Staff (id, clinicId, name, workProfile, phone, shift, status, joinedDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [staffId, defaultClinicId, 'Clinic Administrator', 'Receptionist', '1111111111', 'FULL_DAY', 'ACTIVE', new Date()]
                );
            }

            await connection.execute(
                'UPDATE Users SET username = ?, passwordHash = ?, staffId = ?, clinicId = ?, isActive = 1 WHERE id = ?',
                ['admin_username', adminHashedPass, staffId, defaultClinicId, adminId]
            );
        } else {
            const adminId = uuidv4();
            const staffId = uuidv4();
            await connection.execute(
                'INSERT INTO Staff (id, clinicId, name, workProfile, phone, shift, status, joinedDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [staffId, defaultClinicId, 'Clinic Administrator', 'Receptionist', '1111111111', 'FULL_DAY', 'ACTIVE', new Date()]
            );
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [adminId, defaultClinicId, staffId, 'admin_username', adminHashedPass, 'CLINIC_ADMIN', 1, 0, 1]
            );
        }

        console.log('--- REFINED REPAIR COMPLETE ---');
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

fullRepair();
