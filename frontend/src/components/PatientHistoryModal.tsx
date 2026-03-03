import React, { useEffect, useState } from 'react';
import { X, ClipboardList, Check, Calendar, User, Clock, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Patient } from '../types';

interface PatientHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (id: string, history: string) => void;
    patient: (Patient & { Appointments?: any[] }) | null;
    isPending: boolean;
    isLoading?: boolean;
}

const PatientHistoryModal: React.FC<PatientHistoryModalProps> = ({ isOpen, onClose, onSave, patient, isPending, isLoading }) => {
    const [activeTab, setActiveTab] = useState<'history' | 'visits'>('history');

    const {
        register,
        handleSubmit,
        reset,
        formState: { isDirty }
    } = useForm({
        defaultValues: {
            history: ''
        }
    });

    useEffect(() => {
        if (patient) {
            reset({
                history: patient.history || ''
            });
        }
    }, [patient, reset]);

    if (!isOpen || !patient) return null;

    const onSubmit = (data: { history: string }) => {
        onSave(patient.id, data.history);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl w-full max-w-5xl h-[85vh] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl ring-4 ring-white shadow-sm">
                            {patient.name[0]}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl font-bold text-gray-900">{patient.name}</h2>
                                <span className="px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 text-[10px] font-bold uppercase tracking-wider">
                                    Patient Record
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 font-medium">
                                {patient.gender || 'Not Set'} • {patient.age || 'N/A'} Yrs • {patient.phone}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-white shadow-sm transition-all">
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex px-6 border-b border-gray-100 gap-8 bg-white">
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'history' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        Medical History
                    </button>
                    <button
                        onClick={() => setActiveTab('visits')}
                        className={`py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'visits' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        Visit Timeline ({patient.Appointments?.length || 0})
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden flex">
                    {/* History Tab */}
                    {activeTab === 'history' && (
                        <form onSubmit={handleSubmit(onSubmit)} className="w-full h-full flex flex-col p-6 animate-in slide-in-from-left-4 duration-300">
                            <div className="flex-1 space-y-3">
                                <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    <ClipboardList size={14} /> Medical Background & Notes
                                </label>
                                <textarea
                                    {...register('history')}
                                    className="w-full h-full min-h-[400px] p-6 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary-500/20 focus:bg-white transition-all outline-none text-gray-700 leading-relaxed font-mono text-sm"
                                    placeholder="Type clinical notes, chronic conditions, regular medications..."
                                ></textarea>
                            </div>

                            <div className="flex gap-4 mt-6">
                                <button
                                    type="submit"
                                    disabled={isPending || !isDirty}
                                    className="btn-primary flex-[2] py-3.5 rounded-xl shadow-lg shadow-primary-500/20"
                                >
                                    {isPending ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Updating...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            <Check size={18} /> Save Medical History
                                        </span>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => reset()}
                                    disabled={!isDirty}
                                    className="btn-secondary flex-1 py-3.5 rounded-xl"
                                >
                                    Reset
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Visits Tab */}
                    {activeTab === 'visits' && (
                        <div className="w-full h-full overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right-4 duration-300">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                                    <div className="w-8 h-8 border-3 border-gray-100 border-t-primary-500 rounded-full animate-spin"></div>
                                    <p className="text-sm font-medium">Loading visit history...</p>
                                </div>
                            ) : !patient.Appointments || patient.Appointments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200">
                                    <Calendar size={48} className="opacity-20" />
                                    <div className="text-center">
                                        <h3 className="font-bold text-gray-600">No Visit History</h3>
                                        <p className="text-xs">There are no appointment records for this patient yet.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                                    {patient.Appointments.map((apt, idx) => (
                                        <div key={apt.id} className="relative group">
                                            {/* Dot */}
                                            <div className={`absolute -left-[25px] top-1.5 w-4 h-4 rounded-full border-4 border-white shadow-sm ring-2 ${apt.status === 'scheduled' ? 'bg-blue-500 ring-blue-100' :
                                                    apt.status === 'completed' ? 'bg-emerald-500 ring-emerald-100' :
                                                        'bg-red-500 ring-red-100'
                                                }`}></div>

                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm group-hover:border-primary-200 group-hover:shadow-md transition-all">
                                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 text-gray-700 font-bold text-xs border border-gray-200">
                                                                <Calendar size={14} className="text-gray-400" />
                                                                {apt.appointmentDate}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 text-gray-700 font-bold text-xs border border-gray-200">
                                                                <Clock size={14} className="text-gray-400" />
                                                                {apt.appointmentTime}
                                                            </div>
                                                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                                                                    apt.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                                                                        'bg-red-100 text-red-700'
                                                                }`}>
                                                                {apt.status}
                                                            </span>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2 text-gray-900 font-bold">
                                                                <User size={16} className="text-primary-500" />
                                                                Dr. {apt.doctorName || 'Not Assigned'}
                                                            </div>
                                                            {apt.purpose && (
                                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                                    <Info size={16} className="text-gray-400" />
                                                                    {apt.purpose}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {apt.cancellationReason && (
                                                        <div className="bg-red-50/50 p-3 rounded-xl border border-red-100/50 max-w-sm">
                                                            <p className="text-[10px] font-bold text-red-800 uppercase tracking-widest mb-1">Cancellation Reason</p>
                                                            <p className="text-xs text-red-600 italic">"{apt.cancellationReason}"</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Info */}
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                    <p className="text-[11px] text-gray-400 font-medium">Use the tabs above to switch between Medical History and Visit Timeline.</p>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase">Completed</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase">Scheduled</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase">Cancelled</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientHistoryModal;

