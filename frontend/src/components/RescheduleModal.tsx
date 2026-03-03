import React, { useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Appointment } from '../types';

interface RescheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onReschedule: (id: string, date: string, time: string) => void;
    appointment: Appointment | null;
    isPending: boolean;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({ isOpen, onClose, onReschedule, appointment, isPending }) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues: {
            date: '',
            time: ''
        }
    });

    useEffect(() => {
        if (appointment) {
            reset({
                date: appointment.appointmentDate,
                time: appointment.appointmentTime
            });
        }
    }, [appointment, reset]);

    if (!isOpen || !appointment) return null;

    const onSubmit = (data: { date: string; time: string }) => {
        onReschedule(appointment.id, data.date, data.time);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Reschedule Appointment</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Patient: {appointment.Patient?.name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">New Date</label>
                            <div className="relative">
                                <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="date"
                                    {...register('date', { required: 'Date is required' })}
                                    className={`input input-with-icon ${errors.date ? 'border-red-300' : ''}`}
                                />
                            </div>
                            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">New Time</label>
                            <div className="relative">
                                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="time"
                                    {...register('time', { required: 'Time is required' })}
                                    className={`input input-with-icon ${errors.time ? 'border-red-300' : ''}`}
                                />
                            </div>
                            {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time.message}</p>}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="btn-primary flex-1 py-3"
                        >
                            {isPending ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Updating...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <Check size={18} /> Update Schedule
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1 py-3"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RescheduleModal;
