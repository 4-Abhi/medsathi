import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InvoicePaymentAttributes {
    id: string;
    invoiceId: string;
    clinicId: string;
    amount: number;
    paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'BANK';
    reference?: string;
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface InvoicePaymentCreationAttributes extends Optional<InvoicePaymentAttributes, 'id'> { }

class InvoicePayment extends Model<InvoicePaymentAttributes, InvoicePaymentCreationAttributes> implements InvoicePaymentAttributes {
    declare id: string;
    declare invoiceId: string;
    declare clinicId: string;
    declare amount: number;
    declare paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'BANK';
    declare reference: string;
    declare notes: string;
}

InvoicePayment.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    invoiceId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Invoices', key: 'id' }
    },
    clinicId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Clinics', key: 'id' }
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    paymentMethod: {
        type: DataTypes.ENUM('CASH', 'UPI', 'CARD', 'BANK'),
        allowNull: false
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'InvoicePayment',
    tableName: 'InvoicePayments'
});

export default InvoicePayment;
