import React, { useState, useEffect } from 'react';
import {
    X,
    User,
    Briefcase,
    Phone,
    Mail,
    Clock,
    Plus,
    Save,
    Settings2
} from 'lucide-react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { StaffMember, StaffCategory } from '../../types/staff.types';
import { staffService } from '../../services/staffService';
import { useNavigate } from 'react-router-dom';
import { staffSchema, StaffFormData, staffCategorySchema, StaffCategoryFormData } from '../../schema/staff.schema';
import toast from 'react-hot-toast';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface EditStaffModalProps {
    isOpen: boolean;
    staff: StaffMember | null;
    onClose: () => void;
    onUpdate: (id: string, data: any) => Promise<void>;
    isPending: boolean;
}

const EditStaffModal: React.FC<EditStaffModalProps> = ({ isOpen, staff, onClose, onUpdate, isPending }) => {
    const [staffCategories, setStaffCategories] = useState<StaffCategory[]>([]);
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors }
    } = useForm<StaffFormData>({
        resolver: zodResolver(staffSchema),
        defaultValues: {
            shift: 'FULL_DAY',
            grantPortalAccess: false
        }
    });

    const selectedCategoryId = watch('staffCategoryId');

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
        } catch (error) {
            console.error('Failed to fetch staff categories:', error);
            toast.error('Failed to load categories');
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchCategories();
            setIsAddingCategory(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (staff) {
            reset({
                name: staff.name,
                staffCategoryId: staff.staffCategoryId,
                phone: staff.phone,
                email: staff.email || '',
                shift: staff.shift,
                specialization: staff.specialization || '',
                grantPortalAccess: false
            });
        }
    }, [staff, reset]);

    const onAddCategory = async (data: StaffCategoryFormData) => {
        try {
            const category = await staffService.createStaffCategory({
                name: data.name,
                defaultPortalRole: data.defaultPortalRole || null
            });
            setStaffCategories(prev => [...prev, category]);
            setValue('staffCategoryId', category.id);
            setIsAddingCategory(false);
            resetCat();
            toast.success('Category created successfully');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to create category');
        }
    };

    const onSubmit: SubmitHandler<StaffFormData> = async (data) => {
        if (staff) {
            await onUpdate(staff.id, data);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
                <DialogContent className="sm:max-w-2xl rounded-[2.5rem] border-gray-100 shadow-2xl p-0 overflow-hidden flex flex-col max-h-[90vh]">
                    <DialogHeader className="px-10 py-8 border-b border-gray-50 flex flex-row items-center gap-5 bg-white sticky top-0 z-10">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                            <User className="w-7 h-7" />
                        </div>
                        <div className="flex-1">
                            <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight">Edit Staff Member</DialogTitle>
                            <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-0.5">Management Entity Update</p>
                        </div>
                    </DialogHeader>

                    <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                        <section className="space-y-6">
                            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">01</span>
                                Fundamental Identity
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="col-span-full space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <User className="w-3.5 h-3.5 text-indigo-500" /> Legal Full Name
                                    </label>
                                    <Input
                                        {...register('name')}
                                        className={`h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errors.name ? 'border-red-300' : ''}`}
                                        placeholder="e.g., Dr. Alice Johnson"
                                    />
                                    {errors.name && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errors.name.message}</p>}
                                </div>

                                <div className="col-span-full space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Briefcase className="w-3.5 h-3.5 text-indigo-500" /> Professional Category
                                    </label>
                                    <div className="flex gap-3">
                                        <div className="flex-1">
                                            <Select
                                                value={selectedCategoryId}
                                                onValueChange={(val) => setValue('staffCategoryId', val)}
                                            >
                                                <SelectTrigger className={`h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errors.staffCategoryId ? 'border-red-300' : ''}`}>
                                                    <SelectValue placeholder="Select Category" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl border-gray-100 shadow-2xl p-1">
                                                    {staffCategories.map(cat => (
                                                        <SelectItem key={cat.id} value={cat.id} className="rounded-xl py-3 cursor-pointer font-bold focus:bg-indigo-50 focus:text-indigo-600">
                                                            {cat.name.toUpperCase()}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.staffCategoryId && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errors.staffCategoryId.message}</p>}
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setIsAddingCategory(true)}
                                            className="h-14 px-6 rounded-2xl border-indigo-100 bg-indigo-50 text-indigo-600 font-black uppercase text-[10px] tracking-widest hover:bg-indigo-100"
                                        >
                                            <Plus className="w-4 h-4 mr-2" /> New
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Phone className="w-3.5 h-3.5 text-indigo-500" /> Contact Number
                                    </label>
                                    <Input
                                        type="tel"
                                        {...register('phone')}
                                        maxLength={10}
                                        className={`h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errors.phone ? 'border-red-300' : ''}`}
                                        placeholder="e.g., +91 98765 43210"
                                    />
                                    {errors.phone && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errors.phone.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5 text-indigo-500" /> Digital Email
                                    </label>
                                    <Input
                                        type="email"
                                        {...register('email')}
                                        className={`h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errors.email ? 'border-red-300' : ''}`}
                                        placeholder="alice@example.com"
                                    />
                                    {errors.email && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errors.email.message}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Specialization Context */}
                        {staffCategories.find(c => c.id === selectedCategoryId)?.defaultPortalRole === 'DOCTOR' && (
                            <section className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">02</span>
                                    Clinical Context
                                </h3>
                                <div className="p-8 bg-indigo-50/30 rounded-[2rem] border border-indigo-100/50 space-y-4">
                                    <label className="text-[10px] font-black text-indigo-900 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Briefcase className="w-3.5 h-3.5 text-indigo-500" /> Medical Specialization
                                    </label>
                                    <Input
                                        {...register('specialization')}
                                        className={`h-14 px-6 rounded-2xl border-indigo-100 bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errors.specialization ? 'border-red-300' : ''}`}
                                        placeholder="e.g., Cardiologist, Surgeon, Dentist"
                                    />
                                    {errors.specialization && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errors.specialization.message}</p>}
                                    <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest opacity-60">Authentication requirement for medical level access</p>
                                </div>
                            </section>
                        )}

                        <section className="space-y-6">
                            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">03</span>
                                Temporal Allocation
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {['MORNING', 'EVENING', 'NIGHT', 'FULL_DAY'].map((shift) => {
                                    const currentShift = watch('shift');
                                    return (
                                        <button
                                            key={shift}
                                            type="button"
                                            onClick={() => setValue('shift', shift as any)}
                                            className={`h-14 rounded-2xl border font-black uppercase tracking-widest text-[9px] transition-all ${currentShift === shift
                                                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xl shadow-indigo-100'
                                                : 'bg-gray-50/50 text-gray-400 border-gray-100 hover:border-indigo-100'
                                                }`}
                                        >
                                            {shift.replace('_', ' ')}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    </form>

                    <DialogFooter className="px-10 py-8 border-t border-gray-50 bg-white flex-col sm:flex-row gap-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-900"
                        >
                            Discard Modifications
                        </Button>
                        <Button
                            onClick={handleSubmit(onSubmit)}
                            disabled={isPending}
                            className="flex-[2] h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-2xl shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                        >
                            <Save className="w-4 h-4" />
                            {isPending ? 'Syncing...' : 'Synchronize Profile'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Inline Category Modal */}
            <Dialog open={isAddingCategory} onOpenChange={setIsAddingCategory}>
                <DialogContent className="sm:max-w-md rounded-[2rem] border-gray-100 shadow-2xl p-0 overflow-hidden">
                    <DialogHeader className="px-8 py-6 border-b border-gray-50 bg-indigo-50/30">
                        <DialogTitle className="text-xl font-black text-gray-900 tracking-tight">New Staff Category</DialogTitle>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-0.5">Define Classification</p>
                    </DialogHeader>
                    <form onSubmit={handleSubmitCat(onAddCategory)} className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Category Identifier</label>
                            <Input
                                {...registerCat('name')}
                                autoFocus
                                className={`h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900 ${errorsCat.name ? 'border-red-300' : ''}`}
                                placeholder="e.g., Senior Surgeon"
                            />
                            {errorsCat.name && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1">{errorsCat.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Initial Portal Role Access</label>
                            <Select
                                value={watch('staffCategoryId')}
                                onValueChange={(val) => setValue('staffCategoryId', val)}
                                {...registerCat('defaultPortalRole')}
                            >
                                <SelectTrigger className="h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900">
                                    <SelectValue placeholder="No Default Level" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100 shadow-2xl p-1">
                                    <SelectItem value="DOCTOR" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-indigo-50 focus:text-indigo-600">DOCTOR LEVEL</SelectItem>
                                    <SelectItem value="RECEPTIONIST" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-indigo-50 focus:text-indigo-600">RECEPTIONIST LEVEL</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter className="flex gap-3 pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    setIsAddingCategory(false);
                                    resetCat();
                                }}
                                className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-indigo-100"
                            >
                                <Save className="w-4 h-4 mr-2" /> Commit Category
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default EditStaffModal;
