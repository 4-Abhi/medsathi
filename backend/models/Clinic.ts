import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface ClinicAttributes {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    primaryAdminId?: string;
    plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    maxPortalUsers: number; // -1 for unlimited
    subscriptionStatus: 'trial' | 'active' | 'expired';
    isActive: boolean;
}

interface ClinicCreationAttributes extends Optional<ClinicAttributes, 'id' | 'plan' | 'subscriptionStatus' | 'isActive' | 'maxPortalUsers' | 'primaryAdminId'> { }

class Clinic extends Model<ClinicAttributes, ClinicCreationAttributes> implements ClinicAttributes {
    declare id: string;
    declare name: string;
    declare email: string;
    declare phone: string;
    declare address: string;
    declare primaryAdminId: string;
    declare plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    declare maxPortalUsers: number;
    declare subscriptionStatus: 'trial' | 'active' | 'expired';
    declare isActive: boolean;
}

Clinic.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    primaryAdminId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Staff',
            key: 'id'
        }
    },
    plan: {
        type: DataTypes.ENUM('BASIC', 'PROFESSIONAL', 'ENTERPRISE'),
        defaultValue: 'BASIC'
    },
    maxPortalUsers: {
        type: DataTypes.INTEGER,
        defaultValue: 2
    },
    subscriptionStatus: {
        type: DataTypes.ENUM('trial', 'active', 'expired'),
        defaultValue: 'trial'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    sequelize,
    modelName: 'Clinic'
});

export default Clinic;
