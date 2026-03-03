import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface AppointmentAttributes {
    id: string;
    clinicId: string;
    appointmentDate: string;
    appointmentTime: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    cancellationReason?: string;
    purpose?: string;
    notes?: string;
    consultationFee?: number;

    doctorName?: string;
    doctorId?: string;
    shouldRemind: boolean;
    reminderStatus: 'scheduled' | 'sent' | 'failed' | 'disabled';
    reminderMethod: 'SMS' | 'WhatsApp';
    reminderLeadTime: string;
    reminderSent: boolean;
    duration: number;
    endTime: string;
    UserId?: string;
    PatientId?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface AppointmentCreationAttributes extends Optional<AppointmentAttributes, 'id' | 'status' | 'duration' | 'endTime' | 'shouldRemind' | 'reminderStatus' | 'reminderMethod' | 'reminderLeadTime' | 'reminderSent'> { }

class Appointment extends Model<AppointmentAttributes, AppointmentCreationAttributes> implements AppointmentAttributes {
    declare id: string;
    declare clinicId: string;
    declare appointmentDate: string;
    declare appointmentTime: string;
    declare status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    declare cancellationReason?: string;
    declare purpose?: string;
    declare notes?: string;
    declare consultationFee?: number;

    declare doctorName?: string;
    declare doctorId?: string;
    declare shouldRemind: boolean;
    declare reminderStatus: 'scheduled' | 'sent' | 'failed' | 'disabled';
    declare reminderMethod: 'SMS' | 'WhatsApp';
    declare reminderLeadTime: string;
    declare reminderSent: boolean;
    declare duration: number;
    declare endTime: string;
    declare UserId?: string;
    declare PatientId?: string;
}

Appointment.init({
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
    doctorId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Staff',
            key: 'id'
        }
    },
    appointmentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    appointmentTime: {
        type: DataTypes.TIME,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'),
        defaultValue: 'SCHEDULED'
    },
    consultationFee: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 30
    },
    endTime: {
        type: DataTypes.TIME,
        allowNull: false
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    cancellationReason: {
        type: DataTypes.STRING,
        allowNull: true
    },
    purpose: {
        type: DataTypes.STRING
    },
    doctorName: {
        type: DataTypes.STRING
    },
    shouldRemind: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    reminderStatus: {
        type: DataTypes.ENUM('scheduled', 'sent', 'failed', 'disabled'),
        defaultValue: 'scheduled'
    },
    reminderMethod: {
        type: DataTypes.ENUM('SMS', 'WhatsApp'),
        defaultValue: 'SMS'
    },
    reminderLeadTime: {
        type: DataTypes.STRING,
        defaultValue: '24 hours before'
    },
    reminderSent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    UserId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    PatientId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Patients',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Appointment',
    indexes: [
        {
            name: 'appointments_clinic_doctor_dateTime_idx',
            fields: ['clinicId', 'doctorId', 'appointmentDate', 'appointmentTime']
        }
    ]
});

export default Appointment;
