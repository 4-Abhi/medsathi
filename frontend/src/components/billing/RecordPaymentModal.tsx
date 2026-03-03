import React, { useState } from 'react';
import { X, DollarSign, CreditCard, Smartphone, Banknote, Building2, CheckCircle2 } from 'lucide-react';
import { useRecordPayment } from '../../hooks/api/useBilling';
import { Invoice } from '../../types';
import toast from 'react-hot-toast';

interface RecordPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoice: Invoice;
}

const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({ isOpen, onClose, invoice }) => {
    const [amount, setAmount] = useState<number>(invoice.totalAmount - invoice.paidAmount);
    const [method, setMethod] = useState<string>('CASH');
    const [reference, setReference] = useState<string>('');
    const [notes, setNotes] = useState<string>('');
    const recordPaymentMutation = useRecordPayment();

    if (!isOpen) return null;

    const balance = invoice.totalAmount - invoice.paidAmount;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (amount <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (amount > balance) {
            toast.error('Payment amount cannot exceed balance');
            return;
        }

        recordPaymentMutation.mutate({
            id: invoice.id,
            data: {
                amount,
                paymentMethod: method,
                reference,
                notes
            }
        }, {
            onSuccess: () => {
                toast.success('Payment recorded successfully');
                onClose();
            },
            onError: (error: any) => {
                toast.error(error.response?.data?.message || 'Failed to record payment');
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in fade-in duration-200">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black text-gray-900">Record Payment</h2>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Invoice {invoice.invoiceNumber}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-2xl transition-all">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {/* Summary Card */}
                    <div className="bg-primary-50 p-6 rounded-3xl flex justify-between items-center text-primary-900">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Balance Due</p>
                            <p className="text-2xl font-black">₹{balance.toLocaleString()}</p>
                        </div>
                        <div className="bg-white/50 p-3 rounded-2xl text-primary-600">
                            <DollarSign size={24} />
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Additional Amount</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400">₹</span>
                                <input
                                    type="number"
                                    max={balance}
                                    value={amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    className="input pl-8 h-12 w-full font-black text-lg"
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Payment Method</label>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'CASH', icon: Banknote },
                                    { label: 'UPI', icon: Smartphone },
                                    { label: 'CARD', icon: CreditCard },
                                    { label: 'BANK', icon: Building2 }
                                ].map((m) => (
                                    <button
                                        key={m.label}
                                        type="button"
                                        onClick={() => setMethod(m.label)}
                                        className={`px-4 py-4 rounded-3xl text-xs font-black transition-all border flex flex-col items-center gap-2 ${method === m.label
                                            ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-600/20'
                                            : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-200'
                                            }`}
                                    >
                                        <m.icon size={20} />
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Reference / Transaction ID</label>
                            <input
                                type="text"
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                className="input h-11 w-full text-sm"
                                placeholder="Optional"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Internal Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="input py-3 w-full text-sm min-h-[80px]"
                                placeholder="Additional details..."
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={recordPaymentMutation.isPending}
                        className="btn-primary w-full py-4 text-sm font-black tracking-widest rounded-2xl shadow-xl shadow-primary-600/20 mt-2"
                    >
                        {recordPaymentMutation.isPending ? 'Processing...' : 'Complete Payment'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default RecordPaymentModal;
