const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkEnum() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        console.log('--- CLINIC PLAN COLUMN ---');
        const [rows] = await connection.execute("SHOW COLUMNS FROM Clinics LIKE 'plan'");
        console.log(JSON.stringify(rows, null, 2));

        console.log('--- SUBSCRIPTION STATUS COLUMN ---');
        const [statusRows] = await connection.execute("SHOW COLUMNS FROM Clinics LIKE 'subscriptionStatus'");
        console.log(JSON.stringify(statusRows, null, 2));

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkEnum();
