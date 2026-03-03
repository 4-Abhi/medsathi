import React, { useState } from 'react';
import {
    Plus,
    LayoutDashboard,
    List,
    Download,
    Filter
} from 'lucide-react';
import BillingDashboard from '../components/billing/BillingDashboard';
import InvoiceList from '../components/billing/InvoiceList';
import CreateInvoiceModal from '../components/billing/CreateInvoiceModal';

const Billing: React.FC = () => {
    const [view, setView] = useState<'dashboard' | 'list'>('dashboard');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">Billing & Invoices</h1>
                    <p className="text-gray-500 font-medium">Manage clinic finances and patient billing</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="btn-primary"
                    >
                        <Plus size={20} /> New Invoice
                    </button>
                </div>
            </div>

            {/* View Toggle */}
            <div className="flex p-1.5 bg-gray-100 rounded-2xl w-fit">
                <button
                    onClick={() => setView('dashboard')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-black transition-all ${view === 'dashboard' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <LayoutDashboard size={18} /> Dashboard
                </button>
                <button
                    onClick={() => setView('list')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-black transition-all ${view === 'list' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <List size={18} /> All Invoices
                </button>
            </div>

            {view === 'dashboard' ? (
                <BillingDashboard />
            ) : (
                <InvoiceList />
            )}

            <CreateInvoiceModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </div>
    );
};

export default Billing;
