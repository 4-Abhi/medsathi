const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkCategories() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [rows] = await connection.execute('SELECT id, name, clinicId, isSystem FROM StaffCategories');
        rows.forEach(r => {
            console.log(`ID:[${r.id}] NAME:[${r.name}] CLINIC:[${r.clinicId}] SYSTEM:[${r.isSystem}]`);
        });
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkCategories();
