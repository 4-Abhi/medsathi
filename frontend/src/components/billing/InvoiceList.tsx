import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search,
    Filter,
    ArrowUpRight,
    ArrowRight,
    MoreHorizontal,
    CreditCard,
    Smartphone,
    Mail,
    Trash2,
    User,
    CalendarDays
} from 'lucide-react';
import { useInvoices, useVoidInvoice } from '../../hooks/api/useBilling';
import { useAuth } from '../../context/AuthContext';
import RecordPaymentModal from './RecordPaymentModal';
import VoidInvoiceModal from './VoidInvoiceModal';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import toast from 'react-hot-toast';

const CurrencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const InvoiceList: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<string>('');
    const { data: billingData, isLoading } = useInvoices({ page, limit: 10, status });
    const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);

    const voidInvoiceMutation = useVoidInvoice();

    const isStaff = user?.role === 'CLINIC_ADMIN' || user?.role === 'RECEPTIONIST';

    const handleRecordPayment = (invoice: any) => {
        setSelectedInvoice(invoice);
        setIsPaymentModalOpen(true);
    };

    const handleVoidInvoice = async () => {
        if (!selectedInvoice) return;
        voidInvoiceMutation.mutate(selectedInvoice.id, {
            onSuccess: () => {
                toast.success('Invoice voided successfully');
                setIsVoidModalOpen(false);
                setSelectedInvoice(null);
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to void invoice');
            }
        });
    };

    const handleWhatsAppShare = (invoice: any) => {
        const message = `Hello ${invoice.Patient?.name}, \n\nHere are the details for your invoice *${invoice.invoiceNumber}*:\nTotal Amount: ₹${invoice.totalAmount}\nPaid: ₹${invoice.paidAmount}\nBalance: ₹${invoice.totalAmount - invoice.paidAmount}\nStatus: ${invoice.status}\n\nThank you!`;
        const encodedMessage = encodeURIComponent(message);
        const phone = invoice.Patient?.phone?.replace(/\D/g, ''); // Remove non-digits
        // If phone starts with 0 or doesn't have country code, you might need to fix it. 
        // Assuming Indian numbers if 10 digits.
        const finalPhone = phone?.length === 10 ? `91${phone}` : phone;
        window.open(`https://wa.me/${finalPhone}/?text=${encodedMessage}`, '_blank');
    };

    if (isLoading) {
        return (
            <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-black">Loading invoices...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-3xl border border-gray-100">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search invoice or patient..."
                        className="input input-with-icon h-11 w-full"
                    />
                </div>
                <div className="flex gap-2">
                    {['PAID', 'PARTIAL', 'PENDING'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatus(status === s ? '' : s)}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition-all border ${status === s
                                ? 'bg-primary-600 text-white border-primary-600'
                                : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-200'
                                }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">No.</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Patient</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Paid</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Balance</th>
                                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {billingData?.invoices?.map((invoice) => {
                                const balance = invoice.totalAmount - invoice.paidAmount;
                                return (
                                    <tr key={invoice.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <span className="font-black text-gray-900">{invoice.invoiceNumber}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-900">{invoice.Patient?.name}</span>
                                                <span className="text-secondary-600 font-bold text-xs">Dr. {invoice.Staff?.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-sm text-gray-500 font-semibold">
                                            {new Date(invoice.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="font-black text-gray-900">{CurrencyFormatter.format(invoice.totalAmount)}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="font-black text-emerald-600">{CurrencyFormatter.format(invoice.paidAmount)}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`font-black ${balance > 0 ? 'text-red-500' : 'text-gray-900'}`}>
                                                {CurrencyFormatter.format(balance)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                invoice.status === 'PARTIAL' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                                    'bg-red-50 text-red-700 border-red-100'
                                                }`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center gap-2 justify-end">
                                                {isStaff && invoice.status !== 'PAID' && (
                                                    <button
                                                        onClick={() => handleRecordPayment(invoice)}
                                                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                                                        title="Record Payment"
                                                    >
                                                        <CreditCard size={18} />
                                                    </button>
                                                )}
                                                <Link
                                                    to={`/billing/invoices/${invoice.id}`}
                                                    className="p-2 text-gray-300 hover:text-gray-600 rounded-xl transition-all"
                                                    title="View Details"
                                                >
                                                    <ArrowUpRight size={18} />
                                                </Link>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button className="p-2 text-gray-300 hover:text-gray-600 rounded-xl transition-all">
                                                            <MoreHorizontal size={18} />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-56 p-2 rounded-[1.5rem] shadow-xl border-gray-100">
                                                        <DropdownMenuLabel className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 py-2">
                                                            Actions
                                                        </DropdownMenuLabel>

                                                        <DropdownMenuItem
                                                            onClick={() => navigate(`/patients/${invoice.patientId}`)}
                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer hover:bg-gray-50 text-sm font-bold text-gray-700"
                                                        >
                                                            <User size={16} className="text-gray-400" /> View Patient
                                                        </DropdownMenuItem>

                                                        {invoice.appointmentId && (
                                                            <DropdownMenuItem
                                                                onClick={() => navigate(`/appointments?search=${invoice.invoiceNumber}`)}
                                                                className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer hover:bg-gray-50 text-sm font-bold text-gray-700"
                                                            >
                                                                <CalendarDays size={16} className="text-gray-400" /> View Appointment
                                                            </DropdownMenuItem>
                                                        )}

                                                        <DropdownMenuSeparator className="my-1 bg-gray-50" />

                                                        <DropdownMenuLabel className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 py-2">
                                                            Communication
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuItem
                                                            onClick={() => handleWhatsAppShare(invoice)}
                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50 transition-colors text-sm font-bold"
                                                        >
                                                            <Smartphone size={16} /> Send via WhatsApp
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="flex items-center gap-2 p-2.5 rounded-xl cursor-not-allowed opacity-50 text-blue-600 text-sm font-bold"
                                                        >
                                                            <Mail size={16} /> Email Invoice (Soon)
                                                        </DropdownMenuItem>

                                                        {isStaff && invoice.status !== 'VOIDED' && (
                                                            <>
                                                                <DropdownMenuSeparator className="my-1 bg-gray-50" />
                                                                <DropdownMenuItem
                                                                    onClick={() => {
                                                                        setSelectedInvoice(invoice);
                                                                        setIsVoidModalOpen(true);
                                                                    }}
                                                                    className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50 transition-colors text-sm font-bold"
                                                                >
                                                                    <Trash2 size={16} /> Void Invoice
                                                                </DropdownMenuItem>
                                                            </>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between">
                    <p className="text-xs font-black text-gray-400">Showing page {page} of {billingData?.pagination?.totalPages}</p>
                    <div className="flex gap-2">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="btn-secondary h-9 px-4 text-xs disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button
                            disabled={page >= (billingData?.pagination?.totalPages || 0)}
                            onClick={() => setPage(page + 1)}
                            className="btn-secondary h-9 px-4 text-xs disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {selectedInvoice && (
                <RecordPaymentModal
                    isOpen={isPaymentModalOpen}
                    onClose={() => {
                        setIsPaymentModalOpen(false);
                        setSelectedInvoice(null);
                    }}
                    invoice={selectedInvoice}
                />
            )}
        </div>
    );
};

export default InvoiceList;
