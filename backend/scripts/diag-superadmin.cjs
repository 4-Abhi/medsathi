const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkSuperAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [rows] = await connection.execute('SELECT id, username, email, role FROM Users WHERE role = "SUPER_ADMIN"');
        console.log('--- SUPER_ADMIN DATA ---');
        rows.forEach(r => {
            console.log(`ID:[${r.id}] USER:[${r.username}] EMAIL:[${r.email}] ROLE:[${r.role}]`);
        });
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkSuperAdmin();
