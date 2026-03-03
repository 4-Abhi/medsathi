import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';
import bcrypt from 'bcryptjs';

interface UserAttributes {
    id: string;
    clinicId?: string;
    staffId: string; // Link to Staff business entity
    username: string; // Unique login identity
    passwordHash: string;
    role: 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR' | 'RECEPTIONIST';
    isActive: boolean;
    lastLogin?: Date;
    passwordResetRequired: boolean;
    passwordVersion: number;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'isActive'> { }

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    declare id: string;
    declare clinicId: string;
    declare staffId: string;
    declare username: string;
    declare passwordHash: string;
    declare role: 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR' | 'RECEPTIONIST';
    declare isActive: boolean;
    declare lastLogin: Date;
    declare passwordResetRequired: boolean;
    declare passwordVersion: number;

    public async comparePassword(candidatePassword: string): Promise<boolean> {
        return bcrypt.compare(candidatePassword, this.passwordHash);
    }
}

User.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    clinicId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'Clinics',
            key: 'id'
        }
    },
    staffId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Staff',
            key: 'id'
        }
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    passwordHash: {
        type: DataTypes.STRING,
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('SUPER_ADMIN', 'CLINIC_ADMIN', 'DOCTOR', 'RECEPTIONIST'),
        allowNull: false,
        defaultValue: 'RECEPTIONIST'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    passwordResetRequired: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    passwordVersion: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    lastLogin: {
        type: DataTypes.DATE
    }
}, {
    sequelize,
    modelName: 'User',
    hooks: {
        beforeSave: async (user: User) => {
            if (user.changed('passwordHash')) {
                const salt = await bcrypt.genSalt(10);
                user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
            }
        }
    }
});

export default User;
