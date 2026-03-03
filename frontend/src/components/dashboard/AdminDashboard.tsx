import React from 'react';
import {
    Users,
    Calendar,
    CheckCircle,
    Clock,
    TrendingUp,
    AlertCircle,
    Bell,
    User as UserIcon,
    Plus,
    ArrowRight,
    XCircle,
    HelpCircle,
    TrendingDown,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardStats } from '../../services/dashboardService';
import dayjs from 'dayjs';

interface AdminDashboardProps {
    stats: DashboardStats;
}

const DoubleFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const AdminDashboard: React.FC<AdminDashboardProps> = ({ stats }) => {
    const navigate = useNavigate();
    const now = dayjs();
    const currentTime = now.format('HH:mm:ss');

    const topStats = [
        { label: 'Total Patients', value: stats.totalPatients?.toLocaleString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: "Today's Visits", value: stats.todayAppointmentsCount, icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Completed Today', value: stats.completedTodayCount, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Pending Today', value: stats.pendingTodayCount, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Cancelled Today', value: stats.cancelledTodayCount, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
        { label: 'No Show Today', value: stats.noShowTodayCount, icon: HelpCircle, color: 'text-gray-600', bg: 'bg-gray-50' },
    ];

    const revenueConfig = [
        {
            label: "Today's Revenue",
            value: stats.todayRevenue,
            comparison: null
        },
        {
            label: "This Week",
            value: stats.weekRevenue,
            comparison: stats.revenueComparisonWeekPercent,
            period: 'week'
        },
        {
            label: "This Month",
            value: stats.monthRevenue,
            comparison: stats.revenueComparisonMonthPercent,
            period: 'month'
        },
    ];

    const getStatusStyles = (status: string, time: string) => {
        const isOverdue = status === 'SCHEDULED' && time < currentTime;

        switch (status) {
            case 'SCHEDULED':
                return {
                    badge: isOverdue ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-blue-50 text-blue-700 border border-blue-100',
                    border: isOverdue ? 'border-l-4 border-l-red-500' : ''
                };
            case 'COMPLETED': return { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-100', border: '' };
            case 'CANCELLED': return { badge: 'bg-red-50 text-red-700 border border-red-100', border: '' };
            case 'NO_SHOW': return { badge: 'bg-orange-50 text-orange-700 border border-orange-100', border: '' };
            default: return { badge: 'bg-gray-50 text-gray-700 border border-gray-100', border: '' };
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* 1️⃣ Revenue Section (Priority View for Admins) */}
            <div className="bg-gray-900 text-white p-12 rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative overflow-hidden group">
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h2 className="text-3xl font-black tracking-tight mb-2 flex items-center gap-3">
                                <TrendingUp className="text-emerald-400" size={32} />
                                Revenue Overview
                            </h2>
                            <p className="text-gray-400 font-medium">Financial performance and growth trends</p>
                        </div>
                        <div className="hidden md:flex gap-2">
                            <span className="bg-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">Auto-Refreshes Live</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {revenueConfig.map((rev) => (
                            <div key={rev.label} className="space-y-4">
                                <p className="text-xs font-black text-gray-500 uppercase tracking-widest">{rev.label}</p>
                                <div className="space-y-1">
                                    <h3 className="text-5xl font-black tracking-tighter">{DoubleFormatter.format(rev.value || 0)}</h3>
                                    {rev.comparison !== undefined && rev.comparison !== null && (
                                        <div className={`flex items-center gap-2 text-sm font-black mt-3 ${rev.comparison >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            <div className={`p-1 rounded-lg ${rev.comparison >= 0 ? 'bg-emerald-400/10' : 'bg-red-400/10'}`}>
                                                {rev.comparison >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                            </div>
                                            <span className="flex items-center">
                                                {rev.comparison >= 0 ? '+' : ''}{rev.comparison}%
                                                <span className="text-gray-500 ml-1.5 font-bold">vs last {rev.period}</span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Visual Flair */}
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] group-hover:bg-emerald-500/20 transition-all duration-1000"></div>
                <div className="absolute top-10 right-10 flex gap-1 opacity-20">
                    {[1, 2, 3].map(i => <div key={i} className="w-1 h-12 bg-white/50 rounded-full"></div>)}
                </div>
            </div>

            {/* 2️⃣ Top Stats Row (Clinic Overview) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {topStats.map((stat) => (
                    <div key={stat.label} className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-3 hover:shadow-md transition-all">
                        <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-2xl flex items-center justify-center`}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                            <h3 className="text-xl font-black text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* 3️⃣ Operational Row (HIGH VISIBILITY) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Doctor Load Card */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black">
                                <Users size={20} />
                            </div>
                            Doctor Load
                        </h2>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Today's Distribution</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {stats.doctorLoadSummary?.map((doctor) => (
                            <div
                                key={doctor.doctorId}
                                onClick={() => navigate(`/appointments?doctorId=${doctor.doctorId}`)}
                                className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl cursor-pointer hover:bg-indigo-50 group transition-all"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 flex items-center justify-center font-black text-xs border border-indigo-100">
                                        {doctor.doctorName[0]}
                                    </div>
                                    <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-700">{doctor.doctorName}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="bg-white text-gray-900 px-3 py-1 rounded-lg text-xs font-black border border-gray-100 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all">
                                        {doctor.count}
                                    </span>
                                    <ArrowUpRight size={14} className="text-indigo-300 group-hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-all" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reminder Status Card */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center font-black">
                                <Bell size={20} />
                            </div>
                            Reminder Status
                        </h2>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Automated System</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-5 bg-emerald-50 rounded-3xl border border-emerald-100">
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter mb-2">Sent Today</p>
                            <p className="text-3xl font-black text-emerald-700">{stats.reminderStats.sent}</p>
                        </div>
                        <div className="p-5 bg-orange-50 rounded-3xl border border-orange-100 ring-2 ring-orange-500/10">
                            <p className="text-[10px] font-black text-orange-600 uppercase tracking-tighter mb-2">Pending</p>
                            <p className="text-3xl font-black text-orange-700">{stats.reminderStats.scheduled}</p>
                        </div>
                        <div className="p-5 bg-red-50 rounded-3xl border border-red-100 ring-4 ring-red-500/5">
                            <p className="text-[10px] font-black text-red-600 uppercase tracking-tighter mb-2">Failed</p>
                            <p className="text-3xl font-black text-red-700">{stats.reminderStats.failed}</p>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 opacity-60">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-tighter mb-2">Disabled</p>
                            <p className="text-3xl font-black text-gray-600">{stats.reminderStats.disabled}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4️⃣ Today’s Schedule Section */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                    <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                        <Calendar size={24} className="text-primary-600" />
                        Today's Schedule
                    </h2>
                    <div className="flex gap-4">
                        <Link to="/appointments" className="text-sm font-black text-primary-600 hover:text-primary-700 bg-primary-50 px-5 py-2 rounded-full transition-all hover:scale-105">View Full Calendar</Link>
                    </div>
                </div>

                <div className="divide-y divide-gray-50">
                    {stats.todayAppointments.length > 0 ? (
                        stats.todayAppointments.map((apt) => {
                            const { badge, border } = getStatusStyles(apt.status, apt.appointmentTime);
                            const isOverdue = apt.status === 'SCHEDULED' && apt.appointmentTime < currentTime;

                            return (
                                <div key={apt.id} className={`p-6 flex items-center justify-between hover:bg-gray-50/70 transition-all group ${border}`}>
                                    <div className="flex items-center gap-8">
                                        <div className="text-center min-w-[70px]">
                                            <p className="text-lg font-black text-gray-900">{apt.appointmentTime.substring(0, 5)}</p>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{dayjs(`2000-01-01 ${apt.appointmentTime}`).format('hh:mm A')}</p>
                                        </div>
                                        <div className="h-12 w-px bg-gray-100"></div>
                                        <div>
                                            <p className="text-lg font-black text-gray-900 group-hover:text-primary-600 transition-colors flex items-center gap-2">
                                                {apt.Patient?.name}
                                                {isOverdue && (
                                                    <span className="flex items-center gap-1 text-[9px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-full animate-pulse border border-red-200">
                                                        <AlertCircle size={10} /> OVERDUE
                                                    </span>
                                                )}
                                            </p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <p className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                                                    Dr. {apt.doctorName}
                                                </p>
                                                <span className="text-gray-200">•</span>
                                                <p className="text-xs font-semibold text-gray-400">{apt.purpose || 'General Consultation'}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${badge}`}>
                                                {apt.status}
                                            </span>
                                        </div>
                                        <div className="text-right min-w-[110px]">
                                            {apt.Invoice ? (
                                                <div className="flex flex-col items-end gap-0.5">
                                                    <p className={`text-[10px] font-black uppercase ${apt.Invoice.status === 'PAID' ? 'text-emerald-500' : 'text-orange-500'}`}>
                                                        {apt.Invoice.status}
                                                    </p>
                                                    <p className="text-xl font-black text-gray-900 leading-none">₹{apt.Invoice.paidAmount || 0}</p>
                                                    <p className="text-[9px] font-bold text-gray-400">of ₹{apt.Invoice.totalAmount}</p>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-end gap-0.5">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Expected Fee</p>
                                                    <p className="text-xl font-black text-gray-900 leading-none">₹{apt.consultationFee || 0}</p>
                                                    {apt.status === 'COMPLETED' && (
                                                        <p className="text-[9px] font-bold text-amber-500 uppercase flex items-center gap-1">Unbilled</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="py-24 text-center">
                            <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/10">
                                <CheckCircle size={40} />
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 tracking-tight">No appointments today 🎉</h3>
                            <p className="text-gray-500 font-medium text-lg mt-2">You're all caught up! Take some time for reflection.</p>
                            <Link to="/appointments/add" className="btn-primary mt-10 inline-flex h-14 px-10 rounded-2xl text-lg font-black shadow-primary-500/30">
                                <Plus size={24} /> Schedule Appointment
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
