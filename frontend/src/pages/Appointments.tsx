import React, { useState } from 'react';
import { Search, Filter, MoreHorizontal, Plus, Calendar as CalendarIcon, Bell, BellOff, Clock, Check, CalendarDays, XCircle, MessageSquare, User } from 'lucide-react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Appointment } from '../types';
import { useAppointments, useRescheduleAppointment, useUpdateAppointmentStatus } from '../hooks/api/useAppointments';
import { useDoctors } from '../hooks/api/useStaff';
import { useAuth } from '../context/AuthContext';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import RescheduleModal from '../components/RescheduleModal';
import CancelAppointmentModal from '../components/CancelAppointmentModal';
import ConfirmStatusModal from '../components/ConfirmStatusModal';
import CreateInvoiceModal from '../components/billing/CreateInvoiceModal';
import RecordPaymentModal from '../components/billing/RecordPaymentModal';
import { ReceiptText, CreditCard } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import toast from 'react-hot-toast';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const Appointments: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { data: appointments = [], isLoading: loading, error, refetch } = useAppointments();
    const { data: allDoctors = [] } = useDoctors();
    const rescheduleMutation = useRescheduleAppointment();
    const statusMutation = useUpdateAppointmentStatus();

    const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [isStatusConfirmOpen, setIsStatusConfirmOpen] = useState(false);
    const [isCreateInvoiceModalOpen, setIsCreateInvoiceModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [statusToConfirm, setStatusToConfirm] = useState<'COMPLETED' | 'NO_SHOW' | null>(null);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

    const isAdminOrReceptionist = user?.role === 'CLINIC_ADMIN' || user?.role === 'RECEPTIONIST';

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDate, setFilterDate] = useState(searchParams.get('date') || '');
    const [filterStatus, setFilterStatus] = useState(searchParams.get('filter') === 'overdue' ? 'scheduled' : '');
    const [filterDoctor, setFilterDoctor] = useState(searchParams.get('doctorId') || '');

    const handleRescheduleClick = (apt: Appointment) => {
        setSelectedAppointment(apt);
        setIsRescheduleModalOpen(true);
    };

    const handleCancelClick = (apt: Appointment) => {
        setSelectedAppointment(apt);
        setIsCancelModalOpen(true);
    };

    const handleStatusClick = (apt: Appointment, status: 'COMPLETED' | 'NO_SHOW') => {
        setSelectedAppointment(apt);
        setStatusToConfirm(status);
        setIsStatusConfirmOpen(true);
    };

    const handleStatusConfirm = () => {
        if (!selectedAppointment || !statusToConfirm) return;

        statusMutation.mutate({ id: selectedAppointment.id, status: statusToConfirm }, {
            onSuccess: () => {
                toast.success(`Appointment marked as ${statusToConfirm.replace('_', ' ')}`);
                setIsStatusConfirmOpen(false);
                setSelectedAppointment(null);
                setStatusToConfirm(null);
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to update status');
            }
        });
    };

    const handleCancelConfirm = (reason: string) => {
        if (!selectedAppointment) return;

        statusMutation.mutate({ id: selectedAppointment.id, status: 'CANCELLED', cancellationReason: reason }, {
            onSuccess: () => {
                toast.success('Appointment cancelled successfully');
                setIsCancelModalOpen(false);
                setSelectedAppointment(null);
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to cancel appointment');
            }
        });
    };

    const handleRescheduleSubmit = (id: string, date: string, time: string) => {
        rescheduleMutation.mutate({ id, date, time }, {
            onSuccess: () => {
                toast.success('Appointment rescheduled successfully');
                setIsRescheduleModalOpen(false);
                setSelectedAppointment(null);
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to reschedule');
            }
        });
    };

    // Filtering Logic
    const filteredAppointments = appointments.filter(apt => {
        const matchesSearch =
            apt.Patient?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            apt.Patient?.phone?.includes(searchQuery);

        const matchesDate = !filterDate || apt.appointmentDate === filterDate;
        const matchesStatus = !filterStatus || apt.status?.toLowerCase() === filterStatus.toLowerCase();
        const matchesDoctor = !filterDoctor || apt.doctorId === filterDoctor;

        return matchesSearch && matchesDate && matchesStatus && matchesDoctor;
    });

    // Grouping Logic
    const today = dayjs().startOf('day');
    const yesterday = dayjs().subtract(1, 'day').startOf('day');
    const now = dayjs();

    const groups = {
        today: { title: 'Today', items: [] as Appointment[], color: 'blue', icon: '📅' },
        yesterday: { title: 'Yesterday', items: [] as Appointment[], color: 'orange', icon: '📅' },
        upcoming: { title: 'Upcoming', items: [] as Appointment[], color: 'emerald', icon: '📅' },
        past: { title: 'Past', items: [] as Appointment[], color: 'gray', icon: '📅' },
    };

    filteredAppointments.forEach((apt) => {
        const aptDate = dayjs(apt.appointmentDate).startOf('day');
        if (aptDate.isSame(today)) {
            groups.today.items.push(apt);
        } else if (aptDate.isSame(yesterday)) {
            groups.yesterday.items.push(apt);
        } else if (aptDate.isAfter(today)) {
            groups.upcoming.items.push(apt);
        } else {
            groups.past.items.push(apt);
        }
    });

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'scheduled': return 'bg-blue-100 text-blue-700 ring-blue-200';
            case 'completed': return 'bg-emerald-100 text-emerald-700 ring-emerald-200';
            case 'cancelled': return 'bg-red-100 text-red-700 ring-red-200';
            case 'no_show': return 'bg-orange-100 text-orange-700 ring-orange-200';
            default: return 'bg-gray-100 text-gray-700 ring-gray-200';
        }
    };

    const getBorderColor = (groupKey: string) => {
        switch (groupKey) {
            case 'today': return 'border-l-4 border-l-blue-500';
            case 'upcoming': return 'border-l-4 border-l-emerald-500';
            case 'yesterday': return 'border-l-4 border-l-orange-500';
            case 'past': return 'border-l-4 border-l-gray-400';
            default: return '';
        }
    };

    const isOverdue = (apt: Appointment) => {
        if (apt.status?.toUpperCase() !== 'SCHEDULED') return false;
        const aptDateTime = dayjs(`${apt.appointmentDate}T${apt.appointmentTime}`);
        return aptDateTime.isBefore(now);
    };

    const getBadgeColor = (color: string) => {
        switch (color) {
            case 'blue': return 'bg-blue-100 text-blue-700 ring-blue-200';
            case 'orange': return 'bg-orange-100 text-orange-700 ring-orange-200';
            case 'emerald': return 'bg-emerald-100 text-emerald-700 ring-emerald-200';
            case 'gray': return 'bg-gray-100 text-gray-700 ring-gray-200';
            default: return 'bg-gray-100 text-gray-700 ring-gray-200';
        }
    };

    const hasActiveFilters = searchQuery || filterDate || filterStatus || filterDoctor;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
                    <p className="text-gray-500">Manage and track all patient visits</p>
                </div>
                <div className="flex items-center gap-2">
                    {hasActiveFilters && (
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setFilterDate('');
                                setFilterStatus('');
                                setFilterDoctor('');
                            }}
                            className="text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors mr-2"
                        >
                            Reset Filters
                        </button>
                    )}
                    <Link
                        to="/appointments/add"
                        className="btn-primary"
                    >
                        <Plus size={20} /> Schedule Appointment
                    </Link>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search patient name or phone..."
                        className="input input-with-icon h-11"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
                    <div className="relative flex-1 sm:w-48">
                        <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" size={16} />
                        <input
                            type="date"
                            className="input h-11 text-sm bg-white"
                            style={{ paddingLeft: '3rem' }}
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                        />
                    </div>
                    <div className="relative flex-1 sm:w-40">
                        <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                        <select
                            className="input h-11 text-sm appearance-none bg-white pr-10"
                            style={{ paddingLeft: '3rem' }}
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="no_show">No Show</option>
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <MoreHorizontal size={14} className="rotate-90" />
                        </div>
                    </div>
                    <div className="relative flex-1 sm:w-44">
                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                        <select
                            className="input h-11 text-sm appearance-none bg-white pr-10"
                            style={{ paddingLeft: '3rem' }}
                            value={filterDoctor}
                            onChange={(e) => setFilterDoctor(e.target.value)}
                        >
                            <option value="">All Doctors</option>
                            {allDoctors.map(doc => (
                                <option key={doc.id} value={doc.id}>
                                    {doc.name}
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <MoreHorizontal size={14} className="rotate-90" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-8">
                {Object.entries(groups).map(([key, group]) => {
                    if (group.items.length === 0) return null;

                    return (
                        <div key={key} className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{group.icon}</span>
                                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                                    {group.title}
                                </h2>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ring-1 ${getBadgeColor(group.color)}`}>
                                    {group.items.length}
                                </span>
                            </div>

                            <div className="card overflow-hidden p-0">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Doctor</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date & Time</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Reminder</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Payment</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {group.items.map((apt) => (
                                            <tr
                                                key={apt.id}
                                                className={`hover:bg-primary-50/30 transition-colors ${getBorderColor(key)} ${isOverdue(apt) ? 'bg-amber-50/50' : ''}`}
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-600 text-xs">
                                                            {apt.Patient?.name?.[0]}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-semibold text-gray-900">{apt.Patient?.name}</p>
                                                            <p className="text-xs text-gray-500">{apt.Patient?.phone}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm text-gray-600 font-medium">{apt.doctorName || 'Not Assigned'}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {dayjs(apt.appointmentDate).format('DD MMM YYYY')}
                                                    </p>
                                                    <p className="text-xs text-gray-500">{apt.appointmentTime}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1.5">
                                                        {apt.reminderStatus === 'scheduled' ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase ring-1 ring-blue-200">
                                                                <Clock size={12} /> Scheduled
                                                            </span>
                                                        ) : apt.reminderStatus === 'sent' ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase ring-1 ring-emerald-200">
                                                                <Check size={12} /> Sent
                                                            </span>
                                                        ) : apt.reminderStatus === 'failed' ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase ring-1 ring-red-200">
                                                                <BellOff size={12} /> Failed
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold uppercase ring-1 ring-gray-200">
                                                                <BellOff size={12} /> Disabled
                                                            </span>
                                                        )}

                                                        {apt.shouldRemind && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <p className="text-[11px] font-medium text-gray-900">{apt.reminderLeadTime || '24 hours before'}</p>
                                                                <p className="text-[10px] text-gray-500 flex items-center gap-1">
                                                                    Via <span className="font-semibold text-primary-600">{apt.reminderMethod || 'SMS'}</span>
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-1">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase w-fit ring-1 ${getStatusColor(apt.status || '')}`}>
                                                            {apt.status}
                                                        </span>
                                                        {apt.status?.toUpperCase() === 'CANCELLED' && apt.cancellationReason && (
                                                            <div className="flex items-center gap-1.5 text-[11px] text-gray-500 italic bg-gray-50 p-1.5 rounded-lg border border-gray-100 max-w-[150px]">
                                                                <MessageSquare size={12} className="shrink-0" />
                                                                <span className="truncate" title={apt.cancellationReason}>{apt.cancellationReason}</span>
                                                            </div>
                                                        )}
                                                        {isOverdue(apt) && (
                                                            <span className="text-[10px] font-bold text-amber-600 uppercase flex items-center gap-1">
                                                                <Bell size={10} /> Overdue
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {apt.Invoice ? (
                                                        <Link to={`/billing/invoices/${apt.Invoice.id}`} className="flex flex-col gap-1 group/invoice">
                                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase w-fit border transition-all group-hover/invoice:opacity-80 ${apt.Invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                                apt.Invoice.status === 'PARTIAL' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                                                    'bg-red-50 text-red-700 border-red-100'
                                                                }`}>
                                                                {apt.Invoice.status}
                                                            </span>
                                                            <span className="text-[10px] font-bold text-gray-400 group-hover/invoice:text-primary-600 transition-colors">
                                                                {apt.Invoice.invoiceNumber}
                                                            </span>
                                                        </Link>
                                                    ) : apt.status?.toUpperCase() === 'COMPLETED' ? (
                                                        <span className="text-[10px] font-bold text-amber-500 uppercase flex items-center gap-1">
                                                            <ReceiptText size={10} /> Unbilled
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-gray-300 uppercase">—</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-all outline-none">
                                                                    <MoreHorizontal size={20} />
                                                                </button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl shadow-xl border-gray-100">
                                                                <DropdownMenuLabel className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 py-2">
                                                                    Actions
                                                                </DropdownMenuLabel>

                                                                <DropdownMenuItem
                                                                    onClick={() => navigate(`/patients/${apt.PatientId}`)}
                                                                    className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer hover:bg-gray-50 text-sm font-medium text-gray-700 pointer-events-auto"
                                                                >
                                                                    <User size={16} className="text-gray-400" /> View Patient Profile
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator className="my-1 bg-gray-50" />

                                                                {isAdminOrReceptionist && (
                                                                    <>
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleStatusClick(apt, 'COMPLETED')}
                                                                            disabled={apt.status?.toUpperCase() !== 'SCHEDULED'}
                                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            <Check size={16} /> Mark as Completed
                                                                        </DropdownMenuItem>

                                                                        <DropdownMenuItem
                                                                            onClick={() => handleRescheduleClick(apt)}
                                                                            disabled={apt.status?.toUpperCase() !== 'SCHEDULED'}
                                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-blue-600 focus:text-blue-700 focus:bg-blue-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            <CalendarDays size={16} /> Reschedule Visit
                                                                        </DropdownMenuItem>

                                                                        <DropdownMenuItem
                                                                            onClick={() => handleStatusClick(apt, 'NO_SHOW')}
                                                                            disabled={apt.status?.toUpperCase() !== 'SCHEDULED'}
                                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-orange-600 focus:text-orange-700 focus:bg-orange-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            <Clock size={16} /> Mark as No Show
                                                                        </DropdownMenuItem>

                                                                        <DropdownMenuSeparator className="my-1 bg-gray-50" />

                                                                        <DropdownMenuItem
                                                                            onClick={() => {
                                                                                setSelectedAppointment(apt);
                                                                                setIsCreateInvoiceModalOpen(true);
                                                                            }}
                                                                            disabled={apt.status?.toUpperCase() !== 'COMPLETED'}
                                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-indigo-600 focus:text-indigo-700 focus:bg-indigo-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            <ReceiptText size={16} /> Generate Invoice
                                                                        </DropdownMenuItem>

                                                                        {apt.Invoice && apt.Invoice.status !== 'PAID' && (
                                                                            <DropdownMenuItem
                                                                                onClick={() => {
                                                                                    setSelectedAppointment(apt);
                                                                                    setIsPaymentModalOpen(true);
                                                                                }}
                                                                                className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-primary-600 focus:text-primary-700 focus:bg-primary-50 transition-colors text-sm font-semibold"
                                                                            >
                                                                                <CreditCard size={16} /> Record Payment
                                                                            </DropdownMenuItem>
                                                                        )}

                                                                        <DropdownMenuItem
                                                                            onClick={() => handleCancelClick(apt)}
                                                                            disabled={apt.status?.toUpperCase() !== 'SCHEDULED'}
                                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            <XCircle size={16} /> Cancel Appointment
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}

                {filteredAppointments.length === 0 && !loading && (
                    <div className="card py-12 text-center">
                        <div className="flex flex-col items-center gap-2 text-gray-400">
                            <Filter size={48} className="opacity-20 mb-2" />
                            <p className="text-lg font-medium text-gray-600">
                                {hasActiveFilters ? 'No matches found' : 'No appointments yet'}
                            </p>
                            <p className="text-sm max-w-xs mx-auto">
                                {hasActiveFilters
                                    ? 'Try adjusting your search or filters to find what you are looking for.'
                                    : 'Schedule your first appointment to start tracking patient visits.'}
                            </p>
                            {hasActiveFilters && (
                                <button
                                    onClick={() => {
                                        setSearchQuery('');
                                        setFilterDate('');
                                        setFilterStatus('');
                                        setFilterDoctor('');
                                    }}
                                    className="btn-secondary mt-4 h-9 px-4 text-xs"
                                >
                                    Clear all filters
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <RescheduleModal
                isOpen={isRescheduleModalOpen}
                onClose={() => setIsRescheduleModalOpen(false)}
                onReschedule={handleRescheduleSubmit}
                appointment={selectedAppointment}
                isPending={rescheduleMutation.isPending}
            />

            <CancelAppointmentModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={handleCancelConfirm}
                patientName={selectedAppointment?.Patient?.name || ''}
                isPending={statusMutation.isPending}
            />

            <ConfirmStatusModal
                isOpen={isStatusConfirmOpen}
                onClose={() => {
                    setIsStatusConfirmOpen(false);
                    setStatusToConfirm(null);
                }}
                onConfirm={handleStatusConfirm}
                title={statusToConfirm === 'COMPLETED' ? 'Mark as Completed' : 'Mark as No Show'}
                message={statusToConfirm === 'COMPLETED'
                    ? `Are you sure you want to mark this appointment for ${selectedAppointment?.Patient?.name} as completed?`
                    : `Are you sure you want to mark this appointment for ${selectedAppointment?.Patient?.name} as a no show?`
                }
                confirmText={statusToConfirm === 'COMPLETED' ? 'Confirm Completed' : 'Confirm No Show'}
                confirmColor={statusToConfirm === 'COMPLETED' ? 'emerald' : 'orange'}
                isPending={statusMutation.isPending}
            />

            <CreateInvoiceModal
                isOpen={isCreateInvoiceModalOpen}
                onClose={() => {
                    setIsCreateInvoiceModalOpen(false);
                    setSelectedAppointment(null);
                }}
                initialAppointment={selectedAppointment}
            />

            {selectedAppointment?.Invoice && (
                <RecordPaymentModal
                    isOpen={isPaymentModalOpen}
                    onClose={() => {
                        setIsPaymentModalOpen(false);
                        setSelectedAppointment(null);
                    }}
                    invoice={selectedAppointment.Invoice as any}
                />
            )}
        </div>
    );
};

export default Appointments;
