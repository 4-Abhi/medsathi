import { X, Mail, User, Lock, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateStaff } from '../hooks/api/useStaff';

const addStaffModalSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['DOCTOR', 'RECEPTIONIST']),
});

type AddStaffModalFormData = z.infer<typeof addStaffModalSchema>;

interface AddStaffModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AddStaffModal: React.FC<AddStaffModalProps> = ({ isOpen, onClose }) => {
    const createStaffMutation = useCreateStaff();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<AddStaffModalFormData>({
        resolver: zodResolver(addStaffModalSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            role: 'DOCTOR'
        }
    });

    if (!isOpen) return null;

    const handleFormSubmit = async (data: AddStaffModalFormData) => {
        try {
            await createStaffMutation.mutateAsync({
                ...data,
                phone: '0000000000', // Dummy phone for backend requirement if any, or just empty
                staffCategoryId: '', // Backend might need a default category
                shift: 'FULL_DAY',
                grantPortalAccess: true,
                portalDetails: {
                    username: data.email,
                    password: data.password,
                    role: data.role
                }
            });
            reset();
            onClose();
        } catch (err: any) {
            // Error toast handled by hook mostly, or we could add local error state if needed
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-primary-50/50">
                    <h2 className="text-xl font-bold text-gray-900">Add Staff Member</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                {...register('name')}
                                className={`input input-with-icon ${errors.name ? 'border-red-300' : ''}`}
                                placeholder="Dr. John Doe"
                            />
                        </div>
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                {...register('email')}
                                className={`input input-with-icon ${errors.email ? 'border-red-300' : ''}`}
                                placeholder="john@example.com"
                            />
                        </div>
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="password"
                                {...register('password')}
                                className={`input input-with-icon ${errors.password ? 'border-red-300' : ''}`}
                                placeholder="••••••••"
                            />
                        </div>
                        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                        <div className="relative">
                            <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <select
                                {...register('role')}
                                className="input input-with-icon appearance-none bg-white"
                            >
                                <option value="DOCTOR">Doctor</option>
                                <option value="RECEPTIONIST">Receptionist</option>
                            </select>
                        </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={createStaffMutation.isPending}
                            className="flex-1 btn-primary py-3 rounded-xl shadow-lg shadow-primary-600/20 disabled:opacity-50"
                        >
                            {createStaffMutation.isPending ? 'Adding...' : 'Add Manager'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddStaffModal;
