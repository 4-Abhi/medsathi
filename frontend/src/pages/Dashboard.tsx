import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useDashboardStats } from '../hooks/api/useDashboardStats';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import ReceptionistDashboard from '../components/dashboard/ReceptionistDashboard';
import DoctorDashboard from '../components/dashboard/DoctorDashboard';
import { Loader2 } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const { data: stats, isLoading, error } = useDashboardStats();

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="animate-spin text-primary-600" size={40} />
                <p className="text-gray-500 font-medium animate-pulse">Loading your dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-100 p-8 rounded-3xl text-center">
                <h3 className="text-red-800 font-black text-xl mb-2">Failed to load dashboard</h3>
                <p className="text-red-600">Please try refreshing the page or contact support if the issue persists.</p>
            </div>
        );
    }

    if (!stats) return null;

    const renderDashboard = () => {
        switch (user?.role) {
            case 'CLINIC_ADMIN':
                return <AdminDashboard stats={stats} />;
            case 'RECEPTIONIST':
                return <ReceptionistDashboard stats={stats} />;
            case 'DOCTOR':
                return <DoctorDashboard stats={stats} />;
            default:
                return (
                    <div className="p-8 text-center text-gray-500">
                        Unauthorized role or dashboard not implemented for this role.
                    </div>
                );
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Clinic Overview</h1>
                    <p className="text-gray-500 font-medium">
                        Welcome back, <span className="text-primary-600 font-bold">{user?.name}</span>!
                    </p>
                </div>
            </header>

            <main>
                {renderDashboard()}
            </main>
        </div>
    );
};

export default Dashboard;
