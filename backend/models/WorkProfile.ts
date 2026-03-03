import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface WorkProfileAttributes {
    id: string;
    clinicId: string;
    name: string;
    description?: string;
}

interface WorkProfileCreationAttributes extends Optional<WorkProfileAttributes, 'id'> { }

class WorkProfile extends Model<WorkProfileAttributes, WorkProfileCreationAttributes> implements WorkProfileAttributes {
    declare id: string;
    declare clinicId: string;
    declare name: string;
    declare description: string;
}

WorkProfile.init({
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
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'WorkProfile',
    tableName: 'WorkProfiles'
});

export default WorkProfile;
