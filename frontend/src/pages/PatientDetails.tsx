import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    User,
    Phone,
    Calendar,
    Mail,
    Clock,
    Stethoscope,
    FileText,
    ClipboardList,
    Save,
    CheckCircle2,
    XCircle,
    MoreHorizontal
} from 'lucide-react';
import { usePatient, useUpdatePatient } from '../hooks/api/usePatients';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

const PatientDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: patient, isLoading, error } = usePatient(id || null);
    const updatePatientMutation = useUpdatePatient();

    const [isEditingHistory, setIsEditingHistory] = useState(false);
    const [historyContent, setHistoryContent] = useState('');

    const handleEditHistory = () => {
        setHistoryContent(patient?.history || '');
        setIsEditingHistory(true);
    };

    const handleSaveHistory = () => {
        if (!id) return;
        updatePatientMutation.mutate({
            id,
            data: { history: historyContent }
        }, {
            onSuccess: () => {
                toast.success('Medical history updated');
                setIsEditingHistory(false);
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to update history');
            }
        });
    };

    if (isLoading) {
        return (
            <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-medium">Loading patient details...</p>
            </div>
        );
    }

    if (error || !patient) {
        return (
            <div className="py-20 text-center card bg-red-50 border-red-100">
                <XCircle size={48} className="mx-auto text-red-200 mb-4" />
                <h3 className="text-lg font-bold text-red-900">Patient not found</h3>
                <p className="text-red-500">The patient you are looking for does not exist or has been removed.</p>
                <button
                    onClick={() => navigate('/patients')}
                    className="mt-6 px-6 py-2 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-200"
                >
                    Back to Directory
                </button>
            </div>
        );
    }

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'scheduled': return 'bg-blue-50 text-blue-700 ring-blue-100';
            case 'completed': return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
            case 'cancelled': return 'bg-red-50 text-red-700 ring-red-100';
            case 'no_show': return 'bg-orange-50 text-orange-700 ring-orange-100';
            default: return 'bg-gray-50 text-gray-700 ring-gray-100';
        }
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header & Navigation */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/patients')}
                    className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-100 transition-all text-gray-500 shadow-sm hover:shadow"
                >
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Patient Profile</h1>
                    <p className="text-gray-500">View history and manage patient records</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Patient Summary */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="card text-center py-8">
                        <div className="w-24 h-24 rounded-3xl bg-primary-100 flex items-center justify-center font-bold text-4xl text-primary-600 mx-auto mb-4 shadow-inner">
                            {patient.name?.[0]}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
                        <div className="mt-1 flex items-center justify-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-secondary-50 text-secondary-700 text-xs font-bold uppercase tracking-wider">
                                {patient.gender || 'Not Set'}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider">
                                {patient.age || 'N/A'} Years
                            </span>
                        </div>

                        <div className="mt-8 space-y-4 text-left border-t border-gray-100 pt-6">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                                    <Phone size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone</p>
                                    <p className="text-sm font-semibold text-gray-700">{patient.phone}</p>
                                </div>
                            </div>
                            {patient.email && (
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                                        <Mail size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</p>
                                        <p className="text-sm font-semibold text-gray-700">{patient.email}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                                    <Calendar size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Visits</p>
                                    <p className="text-sm font-semibold text-gray-700">{patient.Appointments?.length || 0} Appointments</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Medical History Card */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <ClipboardList size={18} className="text-primary-600" />
                                <h3 className="font-bold text-gray-900">Medical History</h3>
                            </div>
                            {!isEditingHistory && (
                                <button
                                    onClick={handleEditHistory}
                                    className="text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                                >
                                    Edit
                                </button>
                            )}
                        </div>

                        {isEditingHistory ? (
                            <div className="space-y-4">
                                <textarea
                                    className="input min-h-[150px] text-sm py-3"
                                    placeholder="Add allergy information, past surgeries, chronic conditions..."
                                    value={historyContent}
                                    onChange={(e) => setHistoryContent(e.target.value)}
                                ></textarea>
                                <div className="flex gap-2">
                                    <button
                                        disabled={updatePatientMutation.isPending}
                                        onClick={handleSaveHistory}
                                        className="btn-primary flex-1 h-9 text-xs"
                                    >
                                        <Save size={14} /> {updatePatientMutation.isPending ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button
                                        onClick={() => setIsEditingHistory(false)}
                                        className="btn-secondary h-9 text-xs"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                {patient.history ? (
                                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{patient.history}</p>
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-sm text-gray-400 italic mb-2">No medical history recorded yet.</p>
                                        <button
                                            onClick={handleEditHistory}
                                            className="text-xs font-bold text-primary-600"
                                        >
                                            + Add History
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Appointment History */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card h-full flex flex-col min-h-[600px]">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Clock size={18} className="text-primary-600" />
                                <h3 className="font-bold text-gray-900">Visit Timeline</h3>
                            </div>
                            <button
                                onClick={() => navigate('/appointments/add')}
                                className="btn-secondary h-8 px-3 text-xs"
                            >
                                Schedule New
                            </button>
                        </div>

                        {patient.Appointments && patient.Appointments.length > 0 ? (
                            <div className="space-y-1 relative flex-1">
                                {/* Timeline Line */}
                                <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-gray-100"></div>

                                {patient.Appointments.map((apt, index) => (
                                    <div key={apt.id} className="relative pl-10 pb-8 group last:pb-0">
                                        {/* Dot/Icon */}
                                        <div className={`absolute left-0 top-1.5 w-9 h-9 rounded-xl border-4 border-white flex items-center justify-center z-10 shadow-sm transition-all group-hover:scale-110 ${apt.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-primary-500 text-white'
                                            }`}>
                                            {apt.status === 'COMPLETED' ? <CheckCircle2 size={16} /> : <Calendar size={16} />}
                                        </div>

                                        <div className="p-4 rounded-2xl border border-gray-100 bg-white group-hover:border-primary-100 group-hover:shadow-md group-hover:shadow-primary-50/50 transition-all">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                                        {dayjs(apt.appointmentDate).format('DD MMM, YYYY')} at {dayjs(`2000-01-01T${apt.appointmentTime}`).format('hh:mm A')}
                                                    </p>
                                                    <h4 className="font-bold text-gray-900 mt-0.5">{apt.purpose || 'Routine Checkup'}</h4>
                                                </div>
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${getStatusColor(apt.status)}`}>
                                                    {apt.status}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Stethoscope size={14} className="text-gray-400" />
                                                    <span className="truncate">{apt.doctorName}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Clock size={14} className="text-gray-400" />
                                                    {apt.duration} mins
                                                </div>
                                            </div>

                                            {apt.notes && (
                                                <div className="mt-3 pt-3 border-t border-gray-50 flex items-start gap-2">
                                                    <FileText size={14} className="text-gray-300 mt-0.5" />
                                                    <p className="text-xs text-gray-500 leading-relaxed italic line-clamp-2">
                                                        {apt.notes}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center py-20 px-6">
                                <div className="w-16 h-16 rounded-3xl bg-gray-50 flex items-center justify-center text-gray-200 mb-4">
                                    <Calendar size={32} />
                                </div>
                                <h4 className="font-bold text-gray-900">No appointments found</h4>
                                <p className="text-sm text-gray-500 mt-1 max-w-[240px]">This patient doesn't have any appointments scheduled yet.</p>
                                <button
                                    onClick={() => navigate('/appointments/add')}
                                    className="btn-primary mt-6 h-10 px-6 text-sm"
                                >
                                    Schedule First Visit
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetails;
