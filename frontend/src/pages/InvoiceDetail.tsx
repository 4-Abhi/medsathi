import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    Download,
    Printer,
    CreditCard,
    Calendar,
    User,
    Clock,
    FileText,
    CheckCircle2,
    XCircle,
    ArrowUpRight,
    Smartphone,
    Banknote,
    Building2
} from 'lucide-react';
import { useInvoice } from '../hooks/api/useBilling';
import { useAuth } from '../context/AuthContext';
import RecordPaymentModal from '../components/billing/RecordPaymentModal';
import dayjs from 'dayjs';

const CurrencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const InvoiceDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { data: invoice, isLoading, error } = useInvoice(id || '');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const isStaff = user?.role === 'CLINIC_ADMIN' || user?.role === 'RECEPTIONIST';

    if (isLoading) {
        return (
            <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-black">Loading invoice details...</p>
            </div>
        );
    }

    if (error || !invoice) {
        return (
            <div className="py-20 text-center card bg-red-50 border-red-100 max-w-2xl mx-auto">
                <XCircle size={48} className="mx-auto text-red-200 mb-4" />
                <h3 className="text-lg font-bold text-red-900">Invoice not found</h3>
                <p className="text-red-500 font-medium">The invoice you are looking for does not exist or has been removed.</p>
                <button
                    onClick={() => navigate('/billing')}
                    className="mt-6 px-6 py-2 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-200"
                >
                    Back to Billing
                </button>
            </div>
        );
    }

    const balance = invoice.totalAmount - invoice.paidAmount;

    const getPaymentIcon = (method: string) => {
        switch (method) {
            case 'UPI': return Smartphone;
            case 'CASH': return Banknote;
            case 'BANK': return Building2;
            case 'CARD': return CreditCard;
            default: return CreditCard;
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
            {/* Header & Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/billing')}
                        className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-100 transition-all text-gray-500 shadow-sm hover:shadow no-print"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-black text-gray-900">{invoice.invoiceNumber}</h1>
                            <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                invoice.status === 'PARTIAL' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                    'bg-red-50 text-red-700 border-red-100'
                                }`}>
                                {invoice.status}
                            </span>
                        </div>
                        <p className="text-gray-500 font-bold text-sm">Issued on {dayjs(invoice.createdAt).format('DD MMM, YYYY')}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 no-print">
                    <button
                        onClick={handlePrint}
                        className="btn-secondary h-11 px-5 text-sm font-black gap-2"
                    >
                        <Printer size={18} /> Print
                    </button>
                    <button
                        onClick={handlePrint}
                        className="btn-secondary h-11 px-5 text-sm font-black gap-2"
                    >
                        <Download size={18} /> Download
                    </button>
                    {isStaff && invoice.status !== 'PAID' && (
                        <button
                            onClick={() => setIsPaymentModalOpen(true)}
                            className="btn-primary h-11 px-6 text-sm font-black gap-2 shadow-xl shadow-primary-600/20"
                        >
                            <CreditCard size={18} /> Record Payment
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content: Invoice Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Parties Info */}
                    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Bill To</p>
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-600 font-black text-lg">
                                    {invoice.billingName?.[0] || invoice.Patient?.name?.[0]}
                                </div>
                                <div onClick={() => invoice.Patient && navigate(`/patients/${invoice.Patient.id}`)} className={`${invoice.Patient ? 'cursor-pointer group' : ''}`}>
                                    <h3 className="font-black text-gray-900 group-hover:text-primary-600 transition-colors">
                                        {invoice.billingName || invoice.Patient?.name || 'Unknown Recipient'}
                                    </h3>
                                    <p className="text-sm font-bold text-gray-500">{invoice.billingPhone || invoice.Patient?.phone}</p>
                                    {!invoice.billingName && <p className="text-sm font-bold text-gray-500">{invoice.Patient?.email}</p>}
                                </div>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Doctor In-Charge</p>
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <User size={24} />
                                </div>
                                <div>
                                    <h3 className="font-black text-gray-900">Dr. {invoice.Staff?.name}</h3>
                                    <p className="text-sm font-bold text-gray-500">Professional Consultation</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-50">
                            <h3 className="font-black text-gray-900">Services & Items</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Qty</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Unit Price</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {invoice.InvoiceItems?.map((item: any) => (
                                        <tr key={item.id}>
                                            <td className="px-8 py-5 font-bold text-gray-900">{item.serviceName}</td>
                                            <td className="px-8 py-5 text-gray-500 font-bold">{item.quantity}</td>
                                            <td className="px-8 py-5 text-right font-bold text-gray-500">{CurrencyFormatter.format(item.unitPrice)}</td>
                                            <td className="px-8 py-5 text-right font-black text-gray-900">{CurrencyFormatter.format(item.subtotal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-8 bg-gray-50/50 flex justify-end">
                            <div className="w-full max-w-xs space-y-3">
                                <div className="flex justify-between text-sm font-bold text-gray-500">
                                    <span>Subtotal</span>
                                    <span>{CurrencyFormatter.format(invoice.totalAmount + invoice.discountAmount - invoice.taxAmount)}</span>
                                </div>
                                {invoice.discountAmount > 0 && (
                                    <div className="flex justify-between text-sm font-bold text-red-500">
                                        <span>Discount</span>
                                        <span>-{CurrencyFormatter.format(invoice.discountAmount)}</span>
                                    </div>
                                )}
                                {invoice.taxAmount > 0 && (
                                    <div className="flex justify-between text-sm font-bold text-gray-500">
                                        <span>Tax</span>
                                        <span>+{CurrencyFormatter.format(invoice.taxAmount)}</span>
                                    </div>
                                )}
                                <div className="pt-3 border-t border-gray-200 flex justify-between">
                                    <span className="font-black text-gray-900">Total Amount</span>
                                    <span className="font-black text-primary-600 text-xl">{CurrencyFormatter.format(invoice.totalAmount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Payment History */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-black text-gray-900">Payment Status</h3>
                            <div className={`w-3 h-3 rounded-full ${invoice.status === 'PAID' ? 'bg-emerald-500' : 'bg-orange-500'} animate-pulse`}></div>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Total Paid</p>
                                <p className="text-2xl font-black text-emerald-700">{CurrencyFormatter.format(invoice.paidAmount)}</p>
                            </div>
                            <div className={`p-4 rounded-2xl border ${balance > 0 ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
                                <p className={`text-[10px] font-black ${balance > 0 ? 'text-red-600' : 'text-gray-400'} uppercase tracking-widest mb-1`}>Remaining Balance</p>
                                <p className={`text-2xl font-black ${balance > 0 ? 'text-red-700' : 'text-gray-500'}`}>{CurrencyFormatter.format(balance)}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm h-full min-h-[400px]">
                        <div className="flex items-center gap-2 mb-6">
                            <Clock size={18} className="text-primary-600" />
                            <h3 className="font-black text-gray-900">Payment History</h3>
                        </div>

                        {invoice.InvoicePayments && invoice.InvoicePayments.length > 0 ? (
                            <div className="space-y-6 relative">
                                <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-gray-50"></div>
                                {invoice.InvoicePayments.map((payment: any) => {
                                    const Icon = getPaymentIcon(payment.paymentMethod);
                                    return (
                                        <div key={payment.id} className="relative pl-10">
                                            <div className="absolute left-0 top-0 w-10 h-10 rounded-xl bg-white border-2 border-gray-50 flex items-center justify-center text-gray-400 z-10 shadow-sm">
                                                <Icon size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-gray-900">{CurrencyFormatter.format(payment.amount)}</p>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{dayjs(payment.createdAt).format('DD MMM, YYYY')}</p>
                                                <div className="mt-1 flex items-center gap-1.5">
                                                    <span className="px-2 py-0.5 rounded-md bg-gray-50 text-gray-500 text-[10px] font-black uppercase">{payment.paymentMethod}</span>
                                                    {payment.reference && (
                                                        <span className="text-[10px] font-medium text-gray-400 truncate max-w-[100px]">Ref: {payment.reference}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-200">
                                    <CreditCard size={32} />
                                </div>
                                <p className="text-gray-400 font-bold text-sm italic text-center">No payments recorded yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <RecordPaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => {
                    setIsPaymentModalOpen(false);
                }}
                invoice={invoice}
            />
        </div>
    );
};

export default InvoiceDetail;
