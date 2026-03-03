const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function inspect() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        let output = '';
        const [users] = await connection.execute('DESCRIBE Users');
        output += '--- USERS_COLUMNS ---\n';
        users.forEach(c => output += c.Field + '\n');

        const [staff] = await connection.execute('DESCRIBE Staff');
        output += '\n--- STAFF_COLUMNS ---\n';
        staff.forEach(c => output += c.Field + '\n');

        const [clinics] = await connection.execute('DESCRIBE Clinics');
        output += '\n--- CLINICS_COLUMNS ---\n';
        clinics.forEach(c => output += c.Field + '\n');

        const [clinicData] = await connection.execute('SELECT id, name FROM Clinics LIMIT 1');
        output += '\n--- CLINIC_DATA ---\n';
        clinicData.forEach(c => output += `ID:[${c.id}] NAME:[${c.name}]\n`);

        const [categories] = await connection.execute('DESCRIBE StaffCategories');
        output += '\n--- STAFF_CATEGORIES_COLUMNS ---\n';
        categories.forEach(c => output += c.Field + '\n');

        const fs = require('fs');
        fs.writeFileSync('schema_output.txt', output);
        console.log('Schema written to schema_output.txt');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

inspect();
