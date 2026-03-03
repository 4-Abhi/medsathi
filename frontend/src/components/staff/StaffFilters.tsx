import React, { useState, useEffect } from 'react';
import { staffService } from '../../services/staffService';
import { Search, Filter } from 'lucide-react';
import type { StaffFilters as StaffFiltersType } from '../../types/staff.types';

interface StaffFiltersProps {
    filters: StaffFiltersType;
    onFilterChange: (filters: StaffFiltersType) => void;
}

const StaffFilters: React.FC<StaffFiltersProps> = ({ filters, onFilterChange }) => {
    const [staffCategories, setStaffCategories] = useState<any[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categories = await staffService.getStaffCategories();
                setStaffCategories(categories);
            } catch (error) {
                console.error('Failed to fetch staff categories:', error);
            }
        };
        fetchCategories();
    }, []);

    return (
        <div className="flex flex-col md:flex-row gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search by name or phone..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    value={filters.search || ''}
                    onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
                />
            </div>

            <div className="flex flex-wrap gap-3">
                <select
                    className="px-4 py-2 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                    value={filters.status || 'All'}
                    onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
                >
                    <option value="All">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>

                <select
                    className="px-4 py-2 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                    value={filters.role || 'All'}
                    onChange={(e) => onFilterChange({ ...filters, role: e.target.value })}
                >
                    <option value="All">All Profiles</option>
                    {staffCategories.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>

                <select
                    className="px-4 py-2 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                    value={filters.hasPortalAccess === true ? 'portal' : filters.hasPortalAccess === false ? 'staff' : 'all'}
                    onChange={(e) => {
                        const val = e.target.value;
                        onFilterChange({
                            ...filters,
                            hasPortalAccess: val === 'portal' ? true : val === 'staff' ? false : undefined
                        });
                    }}
                >
                    <option value="all">Access: All</option>
                    <option value="portal">Portal Users</option>
                    <option value="staff">Non-Portal Staff</option>
                </select>
            </div>
        </div>
    );
};

export default StaffFilters;
