const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- USERS SCHEMA ---');
        const [users] = await connection.execute('DESCRIBE Users');
        console.table(users);

        console.log('--- STAFF SCHEMA ---');
        const [staff] = await connection.execute('DESCRIBE Staff');
        console.table(staff);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkSchema();
