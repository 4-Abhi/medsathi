const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env.development') });

async function run() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Password@123',
        database: process.env.DB_NAME || 'client_cms'
    });
    try {
        const [rows] = await conn.execute('SELECT id, name, defaultPortalRole FROM StaffCategories');
        let out = '';
        rows.forEach(r => {
            out += `CAT_ID:[${r.id}] NAME:[${r.name}] ROLE:[${r.defaultPortalRole}]\n`;
        });
        require('fs').writeFileSync('categories_output.txt', out);
        console.log('Categories written to categories_output.txt');
    } catch (e) {
        console.error(e);
    } finally {
        await conn.end();
    }
}
run();
