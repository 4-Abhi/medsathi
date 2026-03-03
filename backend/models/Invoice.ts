import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InvoiceAttributes {
    id: string;
    clinicId: string;
    patientId: string;
    doctorId?: string;
    appointmentId?: string;
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    discountAmount: number;
    taxAmount: number;
    status: 'PAID' | 'PARTIAL' | 'PENDING' | 'VOIDED';
    paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'BANK' | 'MIXED';
    billingName?: string;
    billingPhone?: string;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface InvoiceCreationAttributes extends Optional<InvoiceAttributes, 'id' | 'discountAmount' | 'taxAmount' | 'status'> { }

class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
    declare id: string;
    declare clinicId: string;
    declare patientId: string;
    declare doctorId: string;
    declare appointmentId: string;
    declare invoiceNumber: string;
    declare totalAmount: number;
    declare paidAmount: number;
    declare discountAmount: number;
    declare taxAmount: number;
    declare status: 'PAID' | 'PARTIAL' | 'PENDING' | 'VOIDED';
    declare paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'BANK' | 'MIXED';
    declare billingName: string;
    declare billingPhone: string;
    declare notes: string;
}

Invoice.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    clinicId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Clinics', key: 'id' }
    },
    patientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Patients', key: 'id' }
    },
    doctorId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'Staff', key: 'id' }
    },
    appointmentId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'Appointments', key: 'id' }
    },
    invoiceNumber: {
        type: DataTypes.STRING,
        allowNull: false
    },
    totalAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    paidAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
    },
    discountAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
    },
    taxAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
    },
    status: {
        type: DataTypes.ENUM('PAID', 'PARTIAL', 'PENDING', 'VOIDED'),
        defaultValue: 'PENDING'
    },
    paymentMethod: {
        type: DataTypes.ENUM('CASH', 'UPI', 'CARD', 'BANK', 'MIXED'),
        defaultValue: 'CASH'
    },
    billingName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    billingPhone: {
        type: DataTypes.STRING,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Invoice',
    indexes: [
        {
            unique: true,
            fields: ['clinicId', 'invoiceNumber']
        }
    ]
});

export default Invoice;
