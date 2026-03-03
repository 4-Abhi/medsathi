const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkRelationships() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const [users] = await connection.execute('SELECT id, username, staffId, role FROM Users');
        console.log('--- USERS ---');
        console.log(users);

        for (const user of users) {
            const [staff] = await connection.execute('SELECT id, name FROM Staff WHERE id = ?', [user.staffId]);
            console.log(`User ${user.username} (StaffId: ${user.staffId}) -> Staff Match Found: ${staff.length > 0}`);
            if (staff.length > 0) {
                console.log(`  Staff Name: ${staff[0].name}`);
            }
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkRelationships();
