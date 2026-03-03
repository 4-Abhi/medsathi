import React, { useState } from 'react';
import {
    X,
    Trash2,
    AlertCircle,
    Briefcase,
    Plus,
    Save,
    ChevronRight,
    Search
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useStaffCategories, useCreateStaffCategory, useDeleteStaffCategory } from '../hooks/api/useStaff';
import { staffCategorySchema, StaffCategoryFormData } from '../schema/staff.schema';
import { Link } from 'react-router-dom';

const StaffCategories: React.FC = () => {
    const { data: categories = [], isLoading } = useStaffCategories();
    const createCategory = useCreateStaffCategory();
    const deleteCategory = useDeleteStaffCategory();

    const [searchTerm, setSearchTerm] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<StaffCategoryFormData>({
        resolver: zodResolver(staffCategorySchema)
    });

    const onAddCategory = async (data: StaffCategoryFormData) => {
        try {
            await createCategory.mutateAsync({
                name: data.name,
                defaultPortalRole: data.defaultPortalRole || null
            });
            setIsAdding(false);
            reset();
        } catch (error) {
            // Error handled by hook
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            await deleteCategory.mutateAsync(id);
        }
    };

    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                        <Link to="/staff" className="hover:text-indigo-600 transition-colors">Staff Management</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-gray-900">Work Categories</span>
                    </nav>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Work Categories</h1>
                    <p className="text-gray-500 mt-1">Define professional roles and access levels for your clinic staff.</p>
                </div>

                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all transform active:scale-95 text-sm"
                >
                    <Plus className="w-5 h-5" /> Create New Category
                </button>
            </div>

            {/* Info Box */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 flex gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm shrink-0 border border-indigo-50">
                    <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="font-bold text-indigo-900">About Work Categories</h4>
                    <p className="text-sm text-indigo-700 leading-relaxed mt-1">
                        Categories define the "Role" a user will have in the system. Choosing <span className="font-bold">DOCTOR</span> will enable appointment scheduling and specialized medical fields for those staff members.
                    </p>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/30">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium"
                        />
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-4">
                        <Briefcase className="w-4 h-4" />
                        {filteredCategories.length} Total Categories
                    </div>
                </div>

                <div className="p-6">
                    {isLoading ? (
                        <div className="py-20 text-center">
                            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Syncing with server...</p>
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className="py-20 text-center">
                            <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                                <Search className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No categories found</h3>
                            <p className="text-gray-500 text-sm max-w-xs mx-auto mt-2">Try adjusting your search or create a new category to get started.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredCategories.map(cat => (
                                <div key={cat.id} className="group flex items-center justify-between p-5 bg-white rounded-3xl border border-gray-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50/50 transition-all duration-300">
                                    <div className="flex items-center gap-5">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border transition-colors ${cat.defaultPortalRole === 'DOCTOR' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                                            cat.defaultPortalRole === 'RECEPTIONIST' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                                'bg-gray-50 border-gray-100 text-gray-400'
                                            }`}>
                                            {cat.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-black text-gray-900 text-lg leading-tight">{cat.name}</h3>
                                            <div className="flex items-center gap-2 mt-1.5 transition-opacity">
                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border ${cat.defaultPortalRole === 'DOCTOR' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                                                    cat.defaultPortalRole === 'RECEPTIONIST' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                                        'bg-gray-100 border-gray-200 text-gray-500'
                                                    }`}>
                                                    {cat.defaultPortalRole || 'Standard Staff'}
                                                </span>
                                                {cat.isSystem && (
                                                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-gray-900 text-white">System</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {!cat.isSystem && (
                                        <button
                                            onClick={() => handleDelete(cat.id)}
                                            disabled={deleteCategory.isPending && deleteCategory.variables === cat.id}
                                            className="p-3 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                                            title="Delete Category"
                                        >
                                            {deleteCategory.isPending && deleteCategory.variables === cat.id ? (
                                                <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Trash2 className="w-6 h-6" />
                                            )}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Create Category Modal */}
            {isAdding && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animation-pop-in">
                        <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0">
                            <div>
                                <h3 className="text-xl font-black text-gray-900">New Category</h3>
                                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">Setup Configuration</p>
                            </div>
                            <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(onAddCategory)} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Display Name</label>
                                <input
                                    type="text"
                                    {...register('name')}
                                    autoFocus
                                    className={`w-full px-5 py-4 bg-gray-50 border ${errors.name ? 'border-red-300' : 'border-gray-100'} rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900`}
                                    placeholder="e.g. Senior Specialist"
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.name.message}</p>}
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">System Permission Level</label>
                                <select
                                    {...register('defaultPortalRole')}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900 appearance-none"
                                >
                                    <option value="">Standard Access (No Portal)</option>
                                    <option value="DOCTOR">Doctor (Scheduling + Expertise)</option>
                                    <option value="RECEPTIONIST">Receptionist (Admin Access)</option>
                                </select>
                                {errors.defaultPortalRole && <p className="mt-1 text-xs text-red-500 font-bold ml-1">{errors.defaultPortalRole.message}</p>}
                                <p className="text-[10px] text-gray-400 font-medium px-1 mt-2 leading-relaxed">
                                    Changing permission levels affects what features this group can access within the clinic portal.
                                </p>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAdding(false);
                                        reset();
                                    }}
                                    className="px-6 py-4 text-gray-500 font-black uppercase tracking-widest text-[10px] hover:text-gray-900 transition-colors"
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    disabled={createCategory.isPending}
                                    className="flex-1 px-8 py-4 bg-gray-900 text-white font-black uppercase tracking-widest text-[10px] rounded-[1.25rem] hover:bg-black transition-all shadow-2xl shadow-gray-200 flex items-center justify-center gap-2 group disabled:opacity-50"
                                >
                                    {createCategory.isPending ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                            Finalize Category
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffCategories;
