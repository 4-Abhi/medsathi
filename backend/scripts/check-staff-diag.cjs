const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function checkStaff() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });

    try {
        const clinicId = '3525520a-285c-4445-abbe-35d7249a7f81';
        console.log(`--- STAFF DATA FOR CLINIC ${clinicId} ---`);

        const [rows] = await connection.execute(`
            SELECT 
                s.id, 
                s.name, 
                s.status, 
                s.specialization,
                sc.name as categoryName,
                sc.defaultPortalRole
            FROM Staff s
            JOIN StaffCategories sc ON s.staffCategoryId = sc.id
            WHERE s.clinicId = ?
        `, [clinicId]);

        rows.forEach(r => {
            console.log(`ID:[${r.id}] NAME:[${r.name}] STATUS:[${r.status}] CATEGORY:[${r.categoryName}] ROLE:[${r.defaultPortalRole}] SPEC:[${r.specialization}]`);
        });

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await connection.end();
    }
}

checkStaff();
