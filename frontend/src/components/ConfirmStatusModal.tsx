import React from 'react';
import { X, AlertCircle } from 'lucide-react';

interface ConfirmStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText: string;
    confirmColor: 'emerald' | 'orange' | 'blue' | 'red';
    isPending?: boolean;
}

const ConfirmStatusModal: React.FC<ConfirmStatusModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText,
    confirmColor,
    isPending
}) => {
    if (!isOpen) return null;

    const colorClasses = {
        emerald: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200',
        orange: 'bg-orange-600 hover:bg-orange-700 shadow-orange-200',
        blue: 'bg-blue-600 hover:bg-blue-700 shadow-blue-200',
        red: 'bg-red-600 hover:bg-red-700 shadow-red-200',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${confirmColor === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                                confirmColor === 'orange' ? 'bg-orange-50 text-orange-600' :
                                    confirmColor === 'blue' ? 'bg-blue-50 text-blue-600' :
                                        'bg-red-50 text-red-600'
                            }`}>
                            <AlertCircle size={24} />
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400">
                            <X size={20} />
                        </button>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{message}</p>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 h-11 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all"
                        disabled={isPending}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isPending}
                        className={`flex-[1.5] h-11 rounded-xl text-white text-sm font-bold shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${colorClasses[confirmColor]}`}
                    >
                        {isPending ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmStatusModal;
