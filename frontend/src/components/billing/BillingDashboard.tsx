import React, { useState } from 'react';
import {
    TrendingUp,
    TrendingDown,
    Clock,
    FileText,
    ArrowUpRight,
    ArrowDownRight,
    DollarSign,
    Calendar,
    CreditCard,
    MoreHorizontal,
    Smartphone,
    Mail,
    Trash2,
    User,
    CalendarDays
} from 'lucide-react';
import { useBillingStats, useInvoices, useVoidInvoice } from '../../hooks/api/useBilling';
import { useNavigate, Link } from 'react-router-dom';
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

const BillingDashboard: React.FC = () => {
    const { data: stats, isLoading: statsLoading } = useBillingStats();
    const { data: recentInvoicesData, isLoading: invoicesLoading } = useInvoices({ limit: 5 });
    const { user } = useAuth();
    const navigate = useNavigate();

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
        const phone = invoice.Patient?.phone?.replace(/\D/g, '');
        const finalPhone = phone?.length === 10 ? `91${phone}` : phone;
        window.open(`https://wa.me/${finalPhone}/?text=${encodedMessage}`, '_blank');
    };

    const collectionStats = [
        { label: "Today's Collection", value: stats?.todayCollection || 0, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'This Week', value: stats?.weekCollection || 0, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'This Month', value: stats?.monthCollection || 0, icon: TrendingUp, color: 'text-primary-600', bg: 'bg-primary-50' }
    ];

    const operationalStats = [
        { label: 'Invoices Generated', value: stats?.totalInvoicesThisMonth || 0, icon: FileText, sub: 'This Month', color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Pending Collections', value: stats?.pendingAmount || 0, icon: Clock, sub: 'Total Overdue', color: 'text-red-600', bg: 'bg-red-50' }
    ];

    if (statsLoading || invoicesLoading) {
        return (
            <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-black">Loading dashboard data...</p>
            </div>
        );
    }

    const recentInvoices = recentInvoicesData?.invoices || [];

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Collection Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {collectionStats.map((stat, i) => (
                    <div key={i} className="card p-8 group relative overflow-hidden flex items-center justify-between shadow-sm hover:shadow-xl hover:shadow-primary-100 transition-all">
                        <div className="relative z-10">
                            <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">{stat.label}</p>
                            <h3 className={`text-4xl font-black ${stat.color}`}>{CurrencyFormatter.format(stat.value)}</h3>
                        </div>
                        <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6`}>
                            <stat.icon size={28} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Pending Tasks / Operational Stats */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="card p-8 bg-gray-900 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                            <FileText size={120} className="text-white" />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-white text-xl font-black mb-6">Billing Operations</h3>
                            <div className="space-y-6">
                                {operationalStats.map((stat, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                                                <stat.icon size={20} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
                                                <h4 className="text-lg font-black text-white">{i === 1 ? CurrencyFormatter.format(stat.value) : stat.value}</h4>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Invoices */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6 px-2">
                        <h3 className="text-2xl font-black text-gray-900">Recent Invoices</h3>
                        <Link to="/billing/list" className="text-sm font-black text-primary-600 hover:text-primary-700 flex items-center gap-2 pr-4 group">
                            Full History <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </Link>
                    </div>

                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">No.</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Patient</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {recentInvoices.map((invoice: any) => (
                                        <tr key={invoice.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-black text-gray-900">{invoice.invoiceNumber}</span>
                                                    <span className="text-xs font-bold text-gray-400">{new Date(invoice.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-gray-900">{invoice.Patient?.name}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all ${invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700' :
                                                            invoice.status === 'PARTIAL' ? 'bg-orange-50 text-orange-700' :
                                                                invoice.status === 'VOIDED' ? 'bg-gray-100 text-gray-500 line-through' :
                                                                    'bg-red-50 text-red-700'
                                                            }`}>
                                                            {invoice.status}
                                                        </span>
                                                        <span className="text-xs font-black text-gray-900">{CurrencyFormatter.format(invoice.totalAmount)}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className="flex items-center gap-2 justify-end">
                                                    {isStaff && invoice.status !== 'PAID' && invoice.status !== 'VOIDED' && (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleRecordPayment(invoice); }}
                                                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                                                            title="Record Payment"
                                                        >
                                                            <CreditCard size={18} />
                                                        </button>
                                                    )}
                                                    <Link
                                                        to={`/billing/invoices/${invoice.id}`}
                                                        className="p-2 text-gray-300 hover:text-primary-600 rounded-xl transition-all"
                                                        title="View Details"
                                                    >
                                                        <ArrowUpRight size={20} />
                                                    </Link>

                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <button className="p-2 text-gray-300 hover:text-gray-600 rounded-xl transition-all">
                                                                <MoreHorizontal size={20} />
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
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {isStaff && selectedInvoice && (
                <RecordPaymentModal
                    isOpen={isPaymentModalOpen}
                    onClose={() => {
                        setIsPaymentModalOpen(false);
                        setSelectedInvoice(null);
                    }}
                    invoice={selectedInvoice}
                />
            )}

            {isStaff && selectedInvoice && (
                <VoidInvoiceModal
                    isOpen={isVoidModalOpen}
                    onClose={() => {
                        setIsVoidModalOpen(false);
                        setSelectedInvoice(null);
                    }}
                    onConfirm={handleVoidInvoice}
                    invoiceNumber={selectedInvoice.invoiceNumber}
                    isPending={voidInvoiceMutation.isPending}
                />
            )}
        </div>
    );
};

export default BillingDashboard;
