import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Settings,
    LogOut,
    Bell,
    CreditCard,
    UserSquare2,
    Briefcase,
    LucideIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavItem {
    icon: LucideIcon;
    label: string;
    path: string;
}

const Sidebar: React.FC = () => {
    const { logout, user } = useAuth();

    const getNavItems = (): NavItem[] => {
        const role = user?.role || 'RECEPTIONIST';

        const baseMenu = [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        ];

        switch (role) {
            case 'CLINIC_ADMIN':
                return [
                    ...baseMenu,
                    { icon: Users, label: 'Patients', path: '/patients' },
                    { icon: Calendar, label: 'Appointments', path: '/appointments' },
                    { icon: CreditCard, label: 'Billing', path: '/billing' },
                    { icon: UserSquare2, label: 'Staff', path: '/staff' },
                    { icon: Briefcase, label: 'Work Categories', path: '/staff/categories' },
                    { icon: Settings, label: 'Settings', path: '/settings' },
                ];
            case 'DOCTOR':
                return [
                    ...baseMenu,
                    { icon: Calendar, label: 'Appointments', path: '/appointments' },
                ];
            case 'RECEPTIONIST':
                return [
                    ...baseMenu,
                    { icon: Users, label: 'Patients', path: '/patients' },
                    { icon: Calendar, label: 'Appointments', path: '/appointments' },
                    { icon: CreditCard, label: 'Billing', path: '/billing' },
                ];
            default:
                return baseMenu;
        }
    };

    const navItems = getNavItems();

    return (
        <div className="h-screen w-64 bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-primary-600 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                        <div className="w-4 h-4 bg-primary-600 rounded-sm"></div>
                    </div>
                    ClinicReminder
                </h1>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive
                                ? 'bg-primary-50 text-primary-600'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                        {user?.clinicName?.[0] || 'D'}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium text-gray-900 truncate">{user?.clinicName}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.role?.replace('_', ' ')}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
