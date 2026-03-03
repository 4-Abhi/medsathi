const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function finalRepair() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- STARTING FINAL ROBUST DATABASE REPAIR ---');

        const [clinics] = await connection.execute('SELECT id FROM Clinics LIMIT 1');
        if (clinics.length === 0) {
            console.error('No clinics found.');
            return;
        }
        const defaultClinicId = clinics[0].id;

        const hashedPass = await bcrypt.hash('Password@123', 10);
        const adminHashedPass = await bcrypt.hash('password123', 10);
        const now = new Date();

        // Helper to ensure staff exists
        async function ensureStaff(staffId, name, profile, phone) {
            const [exists] = await connection.execute('SELECT id FROM Staff WHERE id = ?', [staffId]);
            if (exists.length === 0) {
                console.log(`Creating staff: ${name}`);
                await connection.execute(
                    'INSERT INTO Staff (id, clinicId, name, workProfile, phone, shift, status, joinedDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [staffId, defaultClinicId, name, profile, phone, 'FULL_DAY', 'ACTIVE', now, now, now]
                );
            }
        }

        // 1. Repair Super Admin
        console.log('Processing Super Admin...');
        const [superUsers] = await connection.execute('SELECT id, staffId FROM Users WHERE role = "SUPER_ADMIN"');
        let superUserId, superStaffId;

        if (superUsers.length === 0) {
            superUserId = uuidv4();
            superStaffId = uuidv4();
            await ensureStaff(superStaffId, 'System Admin', 'System', '0000000000');
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [superUserId, defaultClinicId, superStaffId, 'superadmin', hashedPass, 'SUPER_ADMIN', 1, 0, 1, now, now]
            );
        } else {
            superUserId = superUsers[0].id;
            superStaffId = superUsers[0].staffId || uuidv4();
            await ensureStaff(superStaffId, 'System Admin', 'System', '0000000000');
            await connection.execute(
                'UPDATE Users SET username = ?, passwordHash = ?, staffId = ?, clinicId = ?, isActive = 1, updatedAt = ? WHERE id = ?',
                ['superadmin', hashedPass, superStaffId, defaultClinicId, now, superUserId]
            );
        }

        // 2. Repair Clinic Admin
        console.log('Processing Clinic Admin...');
        const [clinicAdmins] = await connection.execute('SELECT id, staffId FROM Users WHERE role = "CLINIC_ADMIN"');
        if (clinicAdmins.length > 0) {
            const adminId = clinicAdmins[0].id;
            const staffId = clinicAdmins[0].staffId || uuidv4();
            await ensureStaff(staffId, 'Clinic Admin', 'Receptionist', '1111111111');
            await connection.execute(
                'UPDATE Users SET username = ?, passwordHash = ?, staffId = ?, clinicId = ?, isActive = 1, updatedAt = ? WHERE id = ?',
                ['admin_username', adminHashedPass, staffId, defaultClinicId, now, adminId]
            );
        } else {
            const adminId = uuidv4();
            const staffId = uuidv4();
            await ensureStaff(staffId, 'Clinic Admin', 'Receptionist', '1111111111');
            await connection.execute(
                'INSERT INTO Users (id, clinicId, staffId, username, passwordHash, role, isActive, passwordResetRequired, passwordVersion, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [adminId, defaultClinicId, staffId, 'admin_username', adminHashedPass, 'CLINIC_ADMIN', 1, 0, 1, now, now]
            );
        }

        console.log('--- REPAIR SUCCESSFUL ---');
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

finalRepair();
