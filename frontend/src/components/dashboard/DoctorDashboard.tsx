import React from 'react';
import {
    Calendar,
    CheckCircle,
    Clock,
    User,
    Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardStats } from '../../services/dashboardService';

interface DoctorDashboardProps {
    stats: DashboardStats;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ stats }) => {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'SCHEDULED': return 'bg-blue-100 text-blue-700';
            case 'COMPLETED': return 'bg-emerald-100 text-emerald-700';
            case 'CANCELLED': return 'bg-red-100 text-red-700';
            case 'NO_SHOW': return 'bg-orange-100 text-orange-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Simple Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Your Appointments Today</p>
                        <h3 className="text-2xl font-black text-gray-900">{stats.doctorAppointmentsTodayCount}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Completed Today</p>
                        <h3 className="text-2xl font-black text-gray-900">{stats.completedTodayCount}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-orange-50 text-orange-600 p-4 rounded-2xl">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending</p>
                        <h3 className="text-2xl font-black text-gray-900">{stats.pendingTodayCount}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                            <Calendar size={20} className="text-primary-600" />
                            Your Schedule Today
                        </h2>
                    </div>

                    <div className="divide-y divide-gray-50">
                        {stats.doctorAppointments && stats.doctorAppointments.length > 0 ? (
                            stats.doctorAppointments.map((apt) => (
                                <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className="text-center min-w-[60px]">
                                            <p className="text-sm font-black text-gray-900">{apt.appointmentTime}</p>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">HH:mm</p>
                                        </div>
                                        <div className="h-10 w-px bg-gray-100"></div>
                                        <div>
                                            <p className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{apt.Patient?.name}</p>
                                            <p className="text-xs font-medium text-gray-500">{apt.purpose || 'General Consultation'}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(apt.status)}`}>
                                        {apt.status}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="py-24 text-center">
                                <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6">
                                    <Calendar size={40} />
                                </div>
                                <h3 className="text-xl font-black text-gray-900">No appointments scheduled for you today</h3>
                                <p className="text-gray-500 mt-2 max-w-xs mx-auto">Your schedule is currently clear. Enjoy the quiet time!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
