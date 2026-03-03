import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InvoiceItemAttributes {
    id: string;
    invoiceId: string;
    serviceName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    createdAt?: Date;
    updatedAt?: Date;
}

interface InvoiceItemCreationAttributes extends Optional<InvoiceItemAttributes, 'id'> { }

class InvoiceItem extends Model<InvoiceItemAttributes, InvoiceItemCreationAttributes> implements InvoiceItemAttributes {
    declare id: string;
    declare invoiceId: string;
    declare serviceName: string;
    declare quantity: number;
    declare unitPrice: number;
    declare subtotal: number;
}

InvoiceItem.init({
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
    serviceName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
    },
    unitPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'InvoiceItem'
});

export default InvoiceItem;
