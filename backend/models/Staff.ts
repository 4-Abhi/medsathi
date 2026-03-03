import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface StaffAttributes {
    id: string;
    clinicId: string;
    name: string;
    staffCategoryId: string;
    phone: string;
    email?: string;
    shift: 'MORNING' | 'EVENING' | 'NIGHT' | 'FULL_DAY';
    joinedDate: Date;
    status: 'ACTIVE' | 'INACTIVE';
    isPrimaryAdmin: boolean;
    specialization?: string | null;
    deactivatedAt?: Date;
    deactivationReason?: string;
}

interface StaffCreationAttributes extends Optional<StaffAttributes, 'id' | 'status' | 'joinedDate' | 'isPrimaryAdmin'> { }

class Staff extends Model<StaffAttributes, StaffCreationAttributes> implements StaffAttributes {
    declare id: string;
    declare clinicId: string;
    declare name: string;
    declare staffCategoryId: string;
    declare phone: string;
    declare email: string;
    declare shift: 'MORNING' | 'EVENING' | 'NIGHT' | 'FULL_DAY';
    declare joinedDate: Date;
    declare status: 'ACTIVE' | 'INACTIVE';
    declare isPrimaryAdmin: boolean;
    declare specialization: string | null;
    declare deactivatedAt: Date;
    declare deactivationReason: string;
}

Staff.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    clinicId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Clinics',
            key: 'id'
        }
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    staffCategoryId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'StaffCategories',
            key: 'id'
        }
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
            isEmail: true
        }
    },
    shift: {
        type: DataTypes.ENUM('MORNING', 'EVENING', 'NIGHT', 'FULL_DAY'),
        allowNull: false,
        defaultValue: 'FULL_DAY'
    },
    joinedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    status: {
        type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
        defaultValue: 'ACTIVE'
    },
    isPrimaryAdmin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    specialization: {
        type: DataTypes.STRING,
        allowNull: true
    },
    deactivatedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    deactivationReason: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Staff',
    tableName: 'Staff'
});

export default Staff;
