const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function finalFix() {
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

        // First, check if there are ANY superadmins
        const [existing] = await connection.execute('SELECT id, username FROM Users WHERE role = "SUPER_ADMIN"');
        console.log('Existing SuperAdmins:', existing);

        if (existing.length === 0) {
            console.log('No superadmin found. This is a problem.');
        } else {
            // Update the first one specifically to be sure
            const targetId = existing[0].id;
            await connection.execute(
                'UPDATE Users SET username = ?, passwordHash = ?, isActive = 1 WHERE id = ?',
                [username, hashedPassword, targetId]
            );
            console.log(`Updated ID ${targetId} to username "${username}"`);
        }

        // Final sanity check
        const [final] = await connection.execute('SELECT username, isActive FROM Users WHERE username = "superadmin"');
        console.log('Sanity Check:', final);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

finalFix();
