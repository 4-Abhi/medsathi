const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [rows] = await connection.execute('SELECT id, username, role, clinicId FROM Users');
        console.log('--- USER DATA ---');
        rows.forEach(r => {
            console.log(`ID:[${r.id}] USER:[${r.username}] ROLE:[${r.role}] CLINIC_ID:[${r.clinicId}]`);
        });
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkUsers();
