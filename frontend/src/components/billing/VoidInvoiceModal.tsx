import React from 'react';
import { XCircle, AlertTriangle, Trash2 } from 'lucide-react';

interface VoidInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    invoiceNumber: string;
    isPending: boolean;
}

const VoidInvoiceModal: React.FC<VoidInvoiceModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    invoiceNumber,
    isPending
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-[2.5rem] w-full max-w-md relative z-10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500">
                        <AlertTriangle size={32} />
                    </div>

                    <h2 className="text-2xl font-black text-gray-900 mb-2">Void Invoice?</h2>
                    <p className="text-gray-500 font-bold mb-8">
                        Are you sure you want to void <span className="text-red-600">{invoiceNumber}</span>?
                        This action cannot be undone and will permanently mark the invoice as cancelled.
                    </p>

                    <div className="flex flex-col gap-3">
                        <button
                            disabled={isPending}
                            onClick={onConfirm}
                            className="btn-primary bg-red-600 hover:bg-red-700 h-14 rounded-2xl font-black text-sm gap-2 shadow-xl shadow-red-200"
                        >
                            <Trash2 size={18} /> {isPending ? 'Voiding...' : 'Yes, Void Invoice'}
                        </button>
                        <button
                            onClick={onClose}
                            className="h-14 rounded-2xl font-black text-sm text-gray-400 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VoidInvoiceModal;
