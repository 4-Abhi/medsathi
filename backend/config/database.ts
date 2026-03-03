import '../load-env.js';
import { Sequelize } from 'sequelize';

const dbName = process.env.DB_NAME || 'client_cms';
const dbUser = process.env.DB_USER || 'root';
const dbPass = process.env.DB_PASSWORD || '';
const dbHost = process.env.DB_HOST || '127.0.0.1';
const dialect = (process.env.DB_DIALECT || 'mysql') as any;

const sequelize = new Sequelize(
    dbName,
    dbUser,
    dbPass,
    {
        host: dbHost,
        dialect: dialect,
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        define: {
            timestamps: true
        },
        retry: {
            max: 3
        }
    }
);

export default sequelize;
