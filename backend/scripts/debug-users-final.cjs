const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function debugAllUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [rows] = await connection.execute('SELECT id, username, email, role, isActive, clinicId FROM Users');
        console.log('--- ALL USERS ---');
        rows.forEach(r => {
            console.log(`ID:[${r.id}] USER:[${r.username}] EMAIL:[${r.email}] ROLE:[${r.role}] ACTIVE:[${r.isActive}] CLINIC:[${r.clinicId}]`);
        });
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

debugAllUsers();
