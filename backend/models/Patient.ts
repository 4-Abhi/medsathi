import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface PatientAttributes {
    id: string;
    clinicId: string;
    name: string;
    phone: string;
    email?: string;
    age?: number;
    gender?: string;
    history?: string;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface PatientCreationAttributes extends Optional<PatientAttributes, 'id'> { }

class Patient extends Model<PatientAttributes, PatientCreationAttributes> implements PatientAttributes {
    declare id: string;
    declare clinicId: string;
    declare name: string;
    declare phone: string;
    declare email: string;
    declare age: number;
    declare gender: string;
    declare history: string;
    declare createdBy: string;
}

Patient.init({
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
    phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true
    },
    age: {
        type: DataTypes.INTEGER
    },
    gender: {
        type: DataTypes.STRING
    },
    history: {
        type: DataTypes.TEXT
    },
    createdBy: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Users',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Patient'
});

export default Patient;
