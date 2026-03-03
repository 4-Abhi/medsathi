import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface ActivityLogAttributes {
    id: number;
    portalUserId: string;
    action: string;
    entityType?: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: string; // JSON string
    timestamp: Date;
}

interface ActivityLogCreationAttributes extends Optional<ActivityLogAttributes, 'id' | 'timestamp'> { }

class ActivityLog extends Model<ActivityLogAttributes, ActivityLogCreationAttributes> implements ActivityLogAttributes {
    declare id: number;
    declare portalUserId: string;
    declare action: string;
    declare entityType: string;
    declare entityId: string;
    declare ipAddress: string;
    declare userAgent: string;
    declare details: string;
    declare timestamp: Date;
}

ActivityLog.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    portalUserId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    action: {
        type: DataTypes.STRING,
        allowNull: false
    },
    entityType: {
        type: DataTypes.STRING,
        allowNull: true
    },
    entityId: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ipAddress: {
        type: DataTypes.STRING,
        allowNull: true
    },
    userAgent: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    details: {
        type: DataTypes.JSON,
        allowNull: true
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    sequelize,
    modelName: 'ActivityLog',
    timestamps: false
});

export default ActivityLog;
