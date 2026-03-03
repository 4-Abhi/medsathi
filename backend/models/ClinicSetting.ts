import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface ClinicSettingAttributes {
    id: string;
    clinicId: string;
    address?: string;
    logoUrl?: string;
    defaultShouldRemind: boolean;
    defaultReminderTiming: string;
    defaultReminderMethod: 'SMS' | 'WhatsApp';
    messageTemplate: string;
    smsProvider: string;
    smsApiKey?: string;
    smsConfigured: boolean;
    currentPlan: string;
    usageLimit: number;
    usageCurrent: number;
    defaultAppointmentDuration: number;
}

interface ClinicSettingCreationAttributes extends Optional<ClinicSettingAttributes, 'id' | 'address' | 'logoUrl' | 'defaultShouldRemind' | 'defaultReminderTiming' | 'defaultReminderMethod' | 'smsConfigured' | 'currentPlan' | 'usageLimit' | 'usageCurrent' | 'messageTemplate' | 'smsProvider' | 'defaultAppointmentDuration'> { }

class ClinicSetting extends Model<ClinicSettingAttributes, ClinicSettingCreationAttributes> implements ClinicSettingAttributes {
    declare id: string;
    declare clinicId: string;
    declare address?: string;
    declare logoUrl?: string;
    declare defaultShouldRemind: boolean;
    declare defaultReminderTiming: string;
    declare defaultReminderMethod: 'SMS' | 'WhatsApp';
    declare messageTemplate: string;
    declare smsProvider: string;
    declare smsApiKey?: string;
    declare smsConfigured: boolean;
    declare currentPlan: string;
    declare usageLimit: number;
    declare usageCurrent: number;
    declare defaultAppointmentDuration: number;
}

ClinicSetting.init({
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
    address: {
        type: DataTypes.TEXT
    },
    logoUrl: {
        type: DataTypes.STRING
    },
    defaultShouldRemind: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    defaultReminderTiming: {
        type: DataTypes.STRING,
        defaultValue: '24 hours before'
    },
    defaultReminderMethod: {
        type: DataTypes.ENUM('SMS', 'WhatsApp'),
        defaultValue: 'SMS'
    },
    messageTemplate: {
        type: DataTypes.TEXT,
        defaultValue: 'Hello {{patient_name}}, this is a reminder for your appointment with {{doctor_name}} on {{date}} at {{time}}. See you soon!'
    },
    smsProvider: {
        type: DataTypes.STRING,
        defaultValue: 'Twilio'
    },
    smsApiKey: {
        type: DataTypes.STRING
    },
    smsConfigured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    currentPlan: {
        type: DataTypes.STRING,
        defaultValue: 'Starter'
    },
    usageLimit: {
        type: DataTypes.INTEGER,
        defaultValue: 100
    },
    usageCurrent: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    defaultAppointmentDuration: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'ClinicSetting'
});

export default ClinicSetting;
