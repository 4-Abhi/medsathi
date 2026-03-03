const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function repairUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        // Get the first clinic id
        const [clinics] = await connection.execute('SELECT id FROM Clinics LIMIT 1');
        if (clinics.length === 0) {
            console.log('No clinics found to associate with.');
            return;
        }
        const defaultClinicId = clinics[0].id;
        console.log(`Using Clinic ID: ${defaultClinicId}`);

        // Update CLINIC_ADMIN users with null clinicId
        const [result] = await connection.execute(
            'UPDATE Users SET clinicId = ? WHERE role = ? AND clinicId IS NULL',
            [defaultClinicId, 'CLINIC_ADMIN']
        );
        console.log(`Updated ${result.affectedRows} users.`);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

repairUsers();
