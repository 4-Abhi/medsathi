import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface StaffCategoryAttributes {
    id: string;
    clinicId: string;
    name: string;
    description?: string;
    defaultPortalRole?: 'DOCTOR' | 'RECEPTIONIST' | null;
    isSystem: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

interface StaffCategoryCreationAttributes extends Optional<StaffCategoryAttributes, 'id' | 'description' | 'defaultPortalRole' | 'isSystem'> { }

class StaffCategory extends Model<StaffCategoryAttributes, StaffCategoryCreationAttributes> implements StaffCategoryAttributes {
    declare id: string;
    declare clinicId: string;
    declare name: string;
    declare description: string;
    declare defaultPortalRole: 'DOCTOR' | 'RECEPTIONIST' | null;
    declare isSystem: boolean;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

StaffCategory.init({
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
    description: {
        type: DataTypes.STRING,
        allowNull: true
    },
    defaultPortalRole: {
        type: DataTypes.ENUM('DOCTOR', 'RECEPTIONIST'),
        allowNull: true
    },
    isSystem: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    sequelize,
    modelName: 'StaffCategory',
    tableName: 'StaffCategories',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['clinicId', 'name']
        },
        {
            fields: ['clinicId']
        }
    ]
});

export default StaffCategory;
