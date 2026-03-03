const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [all] = await connection.execute('SELECT username FROM Users');
        console.log('TOTAL_USERS:', all.length);
        all.forEach(u => {
            console.log('USER_FOUND:', u.username);
        });

        const found = all.find(u => u.username === 'admin_username');
        if (found) {
            console.log('SUCCESS: admin_username exists');
        } else {
            console.log('FAILURE: admin_username is missing');
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkAdmin();
