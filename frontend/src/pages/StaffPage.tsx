import React, { useState } from 'react';
import {
    Users,
    UserPlus,
    Briefcase,
    Stethoscope,
    UserRound,
    AlertCircle,
    TrendingUp,
    Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStaff, useCreateStaff, useUpdateStaffStatus, useGrantPortalAccess, useRevokePortalAccess, useUpdateStaff } from '../hooks/api/useStaff';
import StaffTable from '../components/staff/StaffTable';
import StaffFilters from '../components/staff/StaffFilters';
import GrantAccessModal from '../components/staff/GrantAccessModal';
import ActivityLogModal from '../components/staff/ActivityLogModal';
import DeactivateDialog from '../components/staff/DeactivateDialog';
import EditStaffModal from '../components/staff/EditStaffModal';
import StaffPagination from '../components/staff/StaffPagination';
import { StaffFilters as StaffFiltersType, StaffMember } from '../types/staff.types';
import { staffService } from '../services/staffService';
import toast from 'react-hot-toast';

const StaffPage: React.FC = () => {
    const [filters, setFilters] = useState<StaffFiltersType>({
        status: 'ACTIVE',
        role: 'All',
        page: 1,
        limit: 10
    });

    const navigate = useNavigate();

    // Modals state
    const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
    const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);
    const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
    const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const { data, isLoading } = useStaff(filters);
    const createStaff = useCreateStaff();
    const updateStatus = useUpdateStaffStatus();
    const grantAccess = useGrantPortalAccess();
    const revokeAccess = useRevokePortalAccess();
    const updateStaff = useUpdateStaff();

    if (isLoading && !data) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[400px]">
                <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
            </div>
        );
    }

    const stats = data?.stats || { total: 0, doctors: 0, receptionists: 0, activePortalUsers: 0 };
    const subscription = data?.subscription;

    return (
        <div className="w-full p-4 md:p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Enterprise Staff</h1>
                    <p className="text-gray-500 mt-1 font-medium">Manage your clinic's business entities and portal users.</p>
                </div>
                <button
                    onClick={() => navigate('/staff/add')}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 active:scale-95"
                >
                    <UserPlus className="w-5 h-5" /> Add New Staff
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Staff</p>
                            <h3 className="text-2xl font-black text-gray-900">{stats.total}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                            <Stethoscope className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Doctors</p>
                            <h3 className="text-2xl font-black text-gray-900">{stats.doctors}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                            <Briefcase className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Staff</p>
                            <h3 className="text-2xl font-black text-gray-900">{stats.receptionists}</h3>
                        </div>
                    </div>
                </div>

                <div className={`p-6 rounded-2xl shadow-sm border transition-all ${subscription && subscription.currentPortalUsers >= (subscription.maxPortalUsers === -1 ? Infinity : subscription.maxPortalUsers)
                    ? 'bg-red-50 border-red-100'
                    : 'bg-indigo-900 border-indigo-800'
                    }`}>
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${subscription && subscription.currentPortalUsers >= (subscription.maxPortalUsers === -1 ? Infinity : subscription.maxPortalUsers)
                            ? 'bg-red-100 text-red-600'
                            : 'bg-indigo-800 text-indigo-200'
                            }`}>
                            <Shield className="w-6 h-6" />
                        </div>
                        <div>
                            <p className={`text-xs font-bold uppercase tracking-widest ${subscription && subscription.currentPortalUsers >= (subscription.maxPortalUsers === -1 ? Infinity : subscription.maxPortalUsers)
                                ? 'text-red-400'
                                : 'text-indigo-400'
                                }`}>Portal Usage</p>
                            <h3 className={`text-2xl font-black ${subscription && subscription.currentPortalUsers >= (subscription.maxPortalUsers === -1 ? Infinity : subscription.maxPortalUsers)
                                ? 'text-red-700'
                                : 'text-white'
                                }`}>
                                {subscription?.currentPortalUsers} / {subscription?.maxPortalUsers === -1 ? '∞' : subscription?.maxPortalUsers}
                            </h3>
                        </div>
                    </div>
                    {subscription && subscription.currentPortalUsers >= (subscription.maxPortalUsers === -1 ? Infinity : subscription.maxPortalUsers) && (
                        <div className="mt-4 flex items-center justify-between gap-2 p-2 bg-white/40 rounded-lg">
                            <span className="text-[10px] font-black text-red-700 uppercase">Limit Reached</span>
                            <button className="text-[10px] font-black text-white bg-red-600 px-2 py-1 rounded uppercase hover:bg-red-700">Upgrade</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Filters */}
            <StaffFilters filters={filters} onFilterChange={setFilters} />

            {/* Content */}
            <StaffTable
                staff={data?.staff || []}
                onGrantAccess={(staff) => {
                    setSelectedStaff(staff);
                    setIsGrantModalOpen(true);
                }}
                onRevokeAccess={(staff) => {
                    if (window.confirm(`Are you sure you want to revoke portal access for ${staff.name}?`)) {
                        revokeAccess.mutate(staff.id);
                    }
                }}
                // ... onResetPassword, onViewLogs, onToggleStatus, onEdit (remains same)
                onResetPassword={(staff) => {
                    const newPass = prompt(`Enter new password for ${staff.name}:`);
                    if (newPass) {
                        toast.promise(
                            staffService.resetPassword(staff.id, { password: newPass }),
                            {
                                loading: 'Resetting password...',
                                success: 'Password reset successfully',
                                error: 'Failed to reset password'
                            }
                        );
                    }
                }}
                onViewLogs={(staff) => {
                    setSelectedStaff(staff);
                    setIsLogsModalOpen(true);
                }}
                onToggleStatus={(staff) => {
                    setSelectedStaff(staff);
                    if (staff.status === 'ACTIVE') {
                        setIsDeactivateOpen(true);
                    } else {
                        updateStatus.mutate({ id: staff.id, status: 'ACTIVE' });
                    }
                }}
                onEdit={(staff) => {
                    setSelectedStaff(staff);
                    setIsEditModalOpen(true);
                }}
            />

            {data?.pagination && data.pagination.totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                    <StaffPagination
                        currentPage={filters.page || 1}
                        totalPages={data.pagination.totalPages}
                        onPageChange={(page) => setFilters(prev => ({ ...prev, page }))}
                    />
                </div>
            )}

            {/* Modals */}

            <GrantAccessModal
                isOpen={isGrantModalOpen}
                staff={selectedStaff}
                onClose={() => setIsGrantModalOpen(false)}
                onGrant={(id, details) => grantAccess.mutateAsync({ id, details }).then(() => setIsGrantModalOpen(false))}
                isPending={grantAccess.isPending}
            />

            <ActivityLogModal
                isOpen={isLogsModalOpen}
                staff={selectedStaff}
                onClose={() => setIsLogsModalOpen(false)}
            />

            <DeactivateDialog
                isOpen={isDeactivateOpen}
                staff={selectedStaff}
                onClose={() => setIsDeactivateOpen(false)}
                onConfirm={(id, reason) => updateStatus.mutateAsync({ id, status: 'INACTIVE', reason }).then(() => setIsDeactivateOpen(false))}
                isPending={updateStatus.isPending}
            />

            <EditStaffModal
                isOpen={isEditModalOpen}
                staff={selectedStaff}
                onClose={() => setIsEditModalOpen(false)}
                onUpdate={(id, data) => updateStaff.mutateAsync({ id, data }).then(() => setIsEditModalOpen(false))}
                isPending={updateStaff.isPending}
            />
        </div>
    );
};

export default StaffPage;
