import React, { useState, useEffect } from 'react';
import {
    X,
    User,
    Briefcase,
    Phone,
    Mail,
    Clock,
    Shield,
    ShieldAlert,
    Key,
    UserPlus,
    Plus,
    Save,
    Settings2,
    ChevronLeft
} from 'lucide-react';
import { useForm, useWatch, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateStaff } from '../hooks/api/useStaff';
import { staffService } from '../services/staffService';
import { StaffCategory } from '../types/staff.types';
import { useNavigate } from 'react-router-dom';
import { staffSchema, StaffFormData, staffCategorySchema, StaffCategoryFormData } from '../schema/staff.schema';
import toast from 'react-hot-toast';

const AddStaff: React.FC = () => {
    const navigate = useNavigate();
    const createStaff = useCreateStaff();

    const [staffCategories, setStaffCategories] = useState<StaffCategory[]>([]);
    const [isAddingCategory, setIsAddingCategory] = useState(false);

    // Main Form
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        control,
        formState: { errors }
    } = useForm<StaffFormData>({
        resolver: zodResolver(staffSchema),
        defaultValues: {
            name: '',
            staffCategoryId: '',
            phone: '',
            email: '',
            shift: 'FULL_DAY',
            specialization: '',
            grantPortalAccess: false,
            portalDetails: {
                username: '',
                password: '',
                role: 'RECEPTIONIST'
            }
        }
    });

    const grantPortal = watch('grantPortalAccess');
    const selectedCategoryId = watch('staffCategoryId');

    // Inline Category Form
    const {
        register: registerCat,
        handleSubmit: handleSubmitCat,
        reset: resetCat,
        formState: { errors: errorsCat }
    } = useForm<StaffCategoryFormData>({
        resolver: zodResolver(staffCategorySchema)
    });

    const fetchCategories = async () => {
        try {
            const categories = await staffService.getStaffCategories();
            setStaffCategories(categories);
            if (categories.length > 0 && !selectedCategoryId) {
                const firstCat = categories[0];
                setValue('staffCategoryId', firstCat.id);
                setValue('portalDetails.role', (firstCat.defaultPortalRole as any) || 'RECEPTIONIST');
            }
        } catch (error) {
            console.error('Failed to fetch staff categories:', error);
            toast.error('Failed to load categories');
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleCategoryChange = (categoryId: string) => {
        const category = staffCategories.find(c => c.id === categoryId);
        setValue('staffCategoryId', categoryId);
        if (category?.defaultPortalRole) {
            setValue('portalDetails.role', category.defaultPortalRole as 'DOCTOR' | 'RECEPTIONIST');
        }
    };

    const onAddCategory = async (data: StaffCategoryFormData) => {
        try {
            const category = await staffService.createStaffCategory({
                name: data.name,
                defaultPortalRole: data.defaultPortalRole || null
            });
            setStaffCategories(prev => [...prev, category]);
            setValue('staffCategoryId', category.id);
            if (category.defaultPortalRole) {
                setValue('portalDetails.role', category.defaultPortalRole as 'DOCTOR' | 'RECEPTIONIST');
            }
            setIsAddingCategory(false);
            resetCat();
            toast.success('Category created successfully');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to create category');
        }
    };

    const onSubmit: SubmitHandler<StaffFormData> = (data) => {
        createStaff.mutate(data, {
            onSuccess: () => {
                navigate('/staff');
            }
        });
    };

    return (
        <div className="w-full p-4 md:p-8 animate-in fade-in duration-700">
            {/* Header Area */}
            <div className="flex items-center justify-between mb-2">
                <button
                    onClick={() => navigate('/staff')}
                    className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
                >
                    <ChevronLeft className="w-4 h-4" /> Back to Staff
                </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Onboard New Staff</h1>
                    <p className="text-gray-500 mt-1">Initialize professional profiles and system access credentials.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden p-8 md:p-12 space-y-12">
                    {/* Basic Info */}
                    <section>
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-2xl bg-indigo-50 flex items-center justify-center text-xs text-indigo-600 font-black border border-indigo-100">01</span>
                            Professional Identity
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="col-span-full">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Full Identity Name</label>
                                <input
                                    type="text"
                                    {...register('name')}
                                    autoFocus
                                    className={`w-full px-6 py-4 bg-gray-50 border ${errors.name ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                    placeholder="e.g., Dr. Samantha Collins"
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.name.message}</p>}
                            </div>

                            <div className="col-span-full">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Work Classification</label>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="flex-1">
                                        <select
                                            {...register('staffCategoryId', {
                                                onChange: (e) => handleCategoryChange(e.target.value)
                                            })}
                                            className={`w-full px-6 py-4 bg-gray-50 border ${errors.staffCategoryId ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900 appearance-none`}
                                        >
                                            <option value="" disabled>Select Professional Category</option>
                                            {staffCategories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                        {errors.staffCategoryId && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.staffCategoryId.message}</p>}
                                    </div>
                                    <div className="flex gap-2 h-fit">
                                        <button
                                            type="button"
                                            onClick={() => setIsAddingCategory(true)}
                                            className="px-6 py-4 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-indigo-100 transition-all shrink-0"
                                        >
                                            <Plus className="w-4 h-4" /> New Group
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/staff/categories')}
                                            className="p-4 bg-gray-50 text-gray-500 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-all shrink-0"
                                            title="Manage Categories"
                                        >
                                            <Settings2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Contact Number</label>
                                <input
                                    type="tel"
                                    {...register('phone')}
                                    maxLength={10}
                                    className={`w-full px-6 py-4 bg-gray-50 border ${errors.phone ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                    placeholder="+1 (555) 000-0000"
                                />
                                {errors.phone && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.phone.message}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Email Address (Optional)</label>
                                <input
                                    type="email"
                                    {...register('email')}
                                    className={`w-full px-6 py-4 bg-gray-50 border ${errors.email ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                    placeholder="professional@clinic.com"
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.email.message}</p>}
                            </div>

                            {/* Specialization Area */}
                            {staffCategories.find(c => c.id === selectedCategoryId)?.defaultPortalRole === 'DOCTOR' && (
                                <div className="col-span-full p-8 bg-indigo-600 rounded-[2rem] text-white shadow-xl shadow-indigo-100 animation-pop-in">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                                            <Shield className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-3 opacity-70">Medical Specialization</label>
                                            <input
                                                type="text"
                                                {...register('specialization')}
                                                className="w-full px-0 py-2 bg-transparent border-b-2 border-white/30 focus:border-white outline-none transition-all font-black text-2xl placeholder:text-white/30"
                                                placeholder="e.g., Senior Surgeon"
                                            />
                                            <p className="mt-3 text-[10px] font-bold text-indigo-100">This field is mandatory for staff with the DOCTOR portal role.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="col-span-full">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-1">Assigned Operational Shift</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {['MORNING', 'EVENING', 'NIGHT', 'FULL_DAY'].map((shift) => {
                                        const currentShift = watch('shift');
                                        return (
                                            <button
                                                key={shift}
                                                type="button"
                                                onClick={() => setValue('shift', shift as any)}
                                                className={`py-4 text-[10px] font-black rounded-2xl border transition-all uppercase tracking-widest ${currentShift === shift
                                                    ? 'bg-gray-900 text-white border-gray-900 shadow-xl shadow-gray-200'
                                                    : 'bg-white text-gray-500 border-gray-100 hover:border-indigo-200'
                                                    }`}
                                            >
                                                {shift.replace('_', ' ')}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Portal Section */}
                    <section>
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-2xl bg-indigo-50 flex items-center justify-center text-xs text-indigo-600 font-black border border-indigo-100">02</span>
                            Security & Access
                        </h3>

                        <div className={`p-8 rounded-[2.5rem] border-2 transition-all duration-500 ${grantPortal ? 'bg-indigo-50/50 border-indigo-200' : 'bg-gray-50/50 border-gray-100'}`}>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${grantPortal ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-100' : 'bg-white text-gray-400 border-gray-100'}`}>
                                        <ShieldAlert className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-gray-900">Provision Portal Access</h3>
                                        <p className="text-sm text-gray-500 font-medium">Create a digital identity for system interaction.</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer scale-125">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        {...register('grantPortalAccess')}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                </label>
                            </div>

                            {grantPortal && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animation-slide-up">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">System Username</label>
                                        <input
                                            type="text"
                                            {...register('portalDetails.username')}
                                            className={`w-full px-6 py-4 bg-white border ${errors.portalDetails?.username ? 'border-red-300' : 'border-indigo-100'} rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                            placeholder="e.g., s_collins"
                                        />
                                        {errors.portalDetails?.username && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.portalDetails.username.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Secure Password</label>
                                        <div className="relative">
                                            <Key className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                                            <input
                                                type="password"
                                                {...register('portalDetails.password')}
                                                className={`w-full px-6 py-4 bg-white border ${errors.portalDetails?.password ? 'border-red-300' : 'border-indigo-100'} rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        {errors.portalDetails?.password && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.portalDetails.password.message}</p>}
                                    </div>
                                    <div className="col-span-full">
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-1">Portal Permission Mapping</label>
                                        <div className="flex flex-col sm:flex-row gap-3">
                                            {['DOCTOR', 'RECEPTIONIST'].map((role) => {
                                                const currentRole = watch('portalDetails.role');
                                                return (
                                                    <button
                                                        key={role}
                                                        type="button"
                                                        onClick={() => setValue('portalDetails.role', role as any)}
                                                        className={`flex-1 py-4 text-[10px] font-black rounded-2xl border transition-all uppercase tracking-widest ${currentRole === role
                                                            ? 'bg-indigo-900 text-white border-indigo-900 shadow-xl shadow-indigo-100'
                                                            : 'bg-white text-gray-500 border-indigo-100 hover:border-indigo-300'
                                                            }`}
                                                    >
                                                        {role} Level
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {errors.portalDetails?.role && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.portalDetails.role.message}</p>}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Submit Area */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-end h-20">
                    <button
                        type="button"
                        onClick={() => navigate('/staff')}
                        className="w-full sm:w-auto px-10 py-5 text-gray-400 font-black uppercase tracking-widest text-xs hover:text-gray-900 transition-colors"
                    >
                        Discard Setup
                    </button>
                    <button
                        type="submit"
                        disabled={createStaff.isPending}
                        className="w-full sm:w-auto px-12 py-5 bg-indigo-600 text-white font-black uppercase tracking-widest text-xs rounded-3xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 flex items-center justify-center gap-3"
                    >
                        {createStaff.isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Syncing Credentials...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" /> Finalize Onboarding
                            </>
                        )}
                    </button>
                </div>
            </form>

            {/* Inline Category Modal */}
            {isAddingCategory && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animation-pop-in">
                        <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-black text-gray-900">New Category</h3>
                                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">Structural Setup</p>
                            </div>
                            <button onClick={() => setIsAddingCategory(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitCat(onAddCategory)} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Display Name</label>
                                <input
                                    type="text"
                                    {...registerCat('name')}
                                    autoFocus
                                    className={`w-full px-5 py-4 bg-gray-50 border ${errorsCat.name ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                    placeholder="e.g., Senior Surgeon"
                                />
                                {errorsCat.name && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errorsCat.name.message}</p>}
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Access Role Permission</label>
                                <select
                                    {...registerCat('defaultPortalRole')}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900 appearance-none"
                                >
                                    <option value="">No Portal Access</option>
                                    <option value="DOCTOR">DOCTOR Level</option>
                                    <option value="RECEPTIONIST">RECEPTIONIST Level</option>
                                </select>
                                {errorsCat.defaultPortalRole && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errorsCat.defaultPortalRole.message}</p>}
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAddingCategory(false);
                                        resetCat();
                                    }}
                                    className="px-6 py-4 text-gray-500 font-black uppercase tracking-widest text-[10px] hover:text-gray-900 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-8 py-4 bg-gray-900 text-white font-black uppercase tracking-widest text-[10px] rounded-[1.25rem] hover:bg-black transition-all shadow-2xl shadow-gray-200 flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" /> Save Configuration
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddStaff;
