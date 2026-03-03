const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function repairSuperAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const username = 'superadmin';
        const password = 'Password@123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await connection.execute(
            'UPDATE Users SET username = ?, passwordHash = ?, isActive = 1 WHERE role = ?',
            [username, hashedPassword, 'SUPER_ADMIN']
        );

        if (result.affectedRows > 0) {
            console.log(`Successfully updated SUPER_ADMIN with username: ${username}`);
        } else {
            console.log('No SUPER_ADMIN found to update.');
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

repairSuperAdmin();
