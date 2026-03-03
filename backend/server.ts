import './load-env.js';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import sequelize from './config/database.js';
import logger from './utils/logger.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { notFound } from './middleware/notFound.js';

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    logger.error(err.name, err.message);
    process.exit(1);
});

import authRoutes from './routes/auth.js';
import appointmentRoutes from './routes/appointments.js';
import patientRoutes from './routes/patients.js';
import settingsRoutes from './routes/settings.js';
import billingRoutes from './routes/billing.js';
import staffRoutes from './routes/staff.js';
import clinicRoutes from './routes/clinics.js';
import staffCategoriesRoutes from './routes/staffCategories.js';
import dashboardRoutes from './routes/dashboard.js';

// Environment variables loaded at top of file

logger.info(`[BOOT] Environment: ${process.env.NODE_ENV || 'development'}`);
logger.info(`[BOOT] Database: ${process.env.DB_NAME}`);
logger.info(`[BOOT] Dialect: ${process.env.DB_DIALECT || 'mysql'}`);

const app = express();
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
    logger.http(`${req.method} ${req.url}`);
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/clinics', clinicRoutes);
app.use('/api/staff-categories', staffCategoriesRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

let server: any;

sequelize.authenticate().then(() => {
    logger.info('Database connection has been established successfully.');
    server = app.listen(PORT, () => {
        logger.info(`Server is running on port ${PORT}`);
    });
}).catch(err => {
    logger.error('Unable to connect to the database:', err);
    process.exit(1);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err: any) => {
    logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
    logger.error(err.name, err.message);
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    } else {
        process.exit(1);
    }
});

// Graceful shutdown on SIGTERM/SIGINT
const gracefulShutdown = () => {
    logger.info('SIGTERM/SIGINT received. Shutting down gracefully...');
    if (server) {
        server.close(() => {
            logger.info('Process terminated!');
            sequelize.close().then(() => {
                logger.info('Database connection closed.');
                process.exit(0);
            });
        });
    } else {
        process.exit(0);
    }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
