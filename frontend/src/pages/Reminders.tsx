import React, { useState } from 'react';
import {
    Bell,
    Clock,
    CheckCircle,
    AlertCircle,
    Search,
    MessageSquare,
    Smartphone
} from 'lucide-react';
import { useAppointments } from '../hooks/api/useAppointments';
import { Appointment } from '../types';

const Reminders: React.FC = () => {
    const { data: appointments = [], isLoading } = useAppointments();
    const [searchTerm, setSearchTerm] = useState<string>('');

    const reminderAppts = appointments.filter(a => a.shouldRemind);

    // Calculate stats
    const stats = reminderAppts.reduce((acc, a) => {
        if (a.reminderStatus === 'scheduled') acc.scheduled++;
        else if (a.reminderStatus === 'sent') acc.sent++;
        else if (a.reminderStatus === 'failed') acc.failed++;
        return acc;
    }, { scheduled: 0, sent: 0, failed: 0 });

    const filteredReminders = reminderAppts.filter((r: Appointment) =>
        r.Patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.Patient?.phone?.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Communication Center</h1>
                    <p className="text-gray-500">Track and manage patient appointment reminders</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card flex items-center gap-4 border-l-4 border-blue-500">
                    <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Scheduled</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.scheduled}</h3>
                    </div>
                </div>
                <div className="card flex items-center gap-4 border-l-4 border-emerald-500">
                    <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Sent Successfully</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.sent}</h3>
                    </div>
                </div>
                <div className="card flex items-center gap-4 border-l-4 border-red-500">
                    <div className="bg-red-50 p-3 rounded-xl text-red-600">
                        <AlertCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Failed Delivery</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.failed}</h3>
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search patient or mobile..."
                        className="input input-with-icon h-11"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="card overflow-hidden p-0">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Appointment</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Timing</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                                    Loading reminders...
                                </td>
                            </tr>
                        ) : filteredReminders.map((r) => (
                            <tr key={r.id} className="hover:bg-primary-50/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{r.Patient?.name}</p>
                                        <p className="text-xs text-gray-500">{r.Patient?.phone}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-gray-900">{r.appointmentDate}</p>
                                    <p className="text-xs text-gray-500">{r.appointmentTime}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        {r.reminderMethod === 'WhatsApp' ? (
                                            <>
                                                <MessageSquare size={14} className="text-emerald-500" />
                                                <span>WhatsApp</span>
                                            </>
                                        ) : (
                                            <>
                                                <Smartphone size={14} className="text-blue-500" />
                                                <span>SMS</span>
                                            </>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                    {r.reminderLeadTime || '24 hours before'}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${r.reminderStatus === 'scheduled' ? 'bg-blue-100 text-blue-600' :
                                        r.reminderStatus === 'sent' ? 'bg-emerald-100 text-emerald-600' :
                                            r.reminderStatus === 'failed' ? 'bg-red-100 text-red-600' :
                                                'bg-gray-100 text-gray-600'
                                        }`}>
                                        {r.reminderStatus}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {!isLoading && filteredReminders.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                                    No active reminders found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reminders;
