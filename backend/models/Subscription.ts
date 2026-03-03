import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface SubscriptionAttributes {
    id: string;
    clinicId: string;
    plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    maxPortalUsers: number;
    price: number;
    status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
}

interface SubscriptionCreationAttributes extends Optional<SubscriptionAttributes, 'id' | 'status'> { }

class Subscription extends Model<SubscriptionAttributes, SubscriptionCreationAttributes> implements SubscriptionAttributes {
    declare id: string;
    declare clinicId: string;
    declare plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    declare maxPortalUsers: number;
    declare price: number;
    declare status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
    declare currentPeriodStart: Date;
    declare currentPeriodEnd: Date;
}

Subscription.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    clinicId: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: {
            model: 'Clinics',
            key: 'id'
        }
    },
    plan: {
        type: DataTypes.ENUM('BASIC', 'PROFESSIONAL', 'ENTERPRISE'),
        allowNull: false
    },
    maxPortalUsers: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('ACTIVE', 'CANCELLED', 'EXPIRED'),
        defaultValue: 'ACTIVE'
    },
    currentPeriodStart: {
        type: DataTypes.DATE,
        allowNull: false
    },
    currentPeriodEnd: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'Subscription'
});

export default Subscription;
