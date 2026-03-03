import React from 'react';
import { X, AlertCircle, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';

interface CancelAppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (reason: string) => void;
    patientName: string;
    isPending: boolean;
}

const CancelAppointmentModal: React.FC<CancelAppointmentModalProps> = ({ isOpen, onClose, onConfirm, patientName, isPending }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm({
        defaultValues: {
            reason: ''
        }
    });

    if (!isOpen) return null;

    const onSubmit = (data: { reason: string }) => {
        onConfirm(data.reason);
        reset();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                            <AlertCircle size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Cancel Appointment</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Patient: {patientName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">Cancellation Reason (Optional)</label>
                        <textarea
                            {...register('reason')}
                            className="input min-h-[100px] resize-none"
                            placeholder="e.g. Patient called to cancel, sick, etc."
                        ></textarea>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3">
                        <AlertCircle className="text-amber-600 shrink-0" size={18} />
                        <p className="text-xs text-amber-800 leading-relaxed">
                            This will immediately cancel the appointment and disable all scheduled reminders. This action cannot be undone.
                        </p>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="btn-danger flex-1 py-3"
                        >
                            {isPending ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Cancelling...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <Check size={18} /> Confirm Cancellation
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1 py-3"
                        >
                            Back
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CancelAppointmentModal;
