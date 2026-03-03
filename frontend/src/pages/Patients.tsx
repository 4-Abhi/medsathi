import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users,
    Search,
    Plus,
    MoreHorizontal,
    Phone,
    Calendar,
    ChevronRight,
    Filter,
    ClipboardList
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { Patient } from '../types';
import { usePatients, useUpdatePatient, usePatient } from '../hooks/api/usePatients';
import PatientHistoryModal from '../components/PatientHistoryModal';
import toast from 'react-hot-toast';

const Patients: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState<string>('');
    const updatePatientMutation = useUpdatePatient();
    const [debouncedSearch, setDebouncedSearch] = useState<string>('');
    const [filterGender, setFilterGender] = useState<string>('');
    const [filterHasHistory, setFilterHasHistory] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 500); // 500ms debounce
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const { data: patients = [], isLoading: loading, error, refetch } = usePatients({
        search: debouncedSearch,
        gender: filterGender,
        hasHistory: filterHasHistory
    });

    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

    // Fetch full patient detail including appointments when a patient is selected
    const { data: fullPatientDetail, isLoading: isLoadingDetail } = usePatient(selectedPatientId);

    const navigate = useNavigate();


    const handleHistoryClick = (patient: Patient) => {
        setSelectedPatientId(patient.id);
        setIsHistoryModalOpen(true);
    };

    const handleHistorySave = (id: string, history: string) => {
        updatePatientMutation.mutate({ id, data: { history } }, {
            onSuccess: () => {
                toast.success('Medical history updated successfully');
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to update history');
            }
        });
    };

    const handleCloseModal = () => {
        setIsHistoryModalOpen(false);
        setSelectedPatientId(null);
    };



    const filteredPatients = Array.isArray(patients) ? patients : [];

    const clearFilters = () => {
        setFilterGender('');
        setFilterHasHistory('');
        setSearchTerm('');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Patient Directory</h1>
                    <p className="text-gray-500">View and manage patient medical history</p>
                </div>
                <button
                    onClick={() => navigate('/appointments/add')}
                    className="btn-primary"
                >
                    <Plus size={20} /> Register New Patient
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center relative">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or mobile number..."
                        className="input input-with-icon h-11"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="relative">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`btn-secondary h-11 px-6 flex items-center gap-2 ${(filterGender || filterHasHistory) ? 'border-primary-600 text-primary-600 bg-primary-50' : ''}`}
                    >
                        <Filter size={18} />
                        Filters
                        {(filterGender || filterHasHistory) && (
                            <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                        )}
                    </button>

                    {isFilterOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setIsFilterOpen(false)}
                            ></div>
                            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 z-20 p-6 animate-in fade-in zoom-in duration-200 origin-top-right">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-gray-900">Advanced Filters</h3>
                                    <button
                                        onClick={clearFilters}
                                        className="text-xs font-bold text-primary-600 hover:text-primary-700"
                                    >
                                        Clear All
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Gender</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['Male', 'Female', 'Other'].map(g => (
                                                <button
                                                    key={g}
                                                    onClick={() => setFilterGender(filterGender === g ? '' : g)}
                                                    className={`px-3 py-2 rounded-xl text-sm font-bold transition-all border ${filterGender === g
                                                        ? 'bg-primary-600 text-white border-primary-600'
                                                        : 'bg-gray-50 text-gray-600 border-gray-100 hover:border-gray-200'}`}
                                                >
                                                    {g}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Medical History</label>
                                        <div className="space-y-2">
                                            <button
                                                onClick={() => setFilterHasHistory(filterHasHistory === 'true' ? '' : 'true')}
                                                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${filterHasHistory === 'true'
                                                    ? 'bg-primary-50 text-primary-700 border-primary-200'
                                                    : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'}`}
                                            >
                                                Has Medical History
                                            </button>
                                            <button
                                                onClick={() => setFilterHasHistory(filterHasHistory === 'false' ? '' : 'false')}
                                                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${filterHasHistory === 'false'
                                                    ? 'bg-primary-50 text-primary-700 border-primary-200'
                                                    : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'}`}
                                            >
                                                No History Recorded
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setIsFilterOpen(false)}
                                    className="w-full mt-6 btn-primary h-10 rounded-xl text-sm"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center">
                    <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading patient directory...</p>
                </div>
            ) : error ? (
                <div className="py-20 text-center card bg-red-50 border-red-100">
                    <p className="text-red-600 font-bold mb-2">Error Loading Data</p>
                    <p className="text-red-500">{(error as any)?.message || 'Something went wrong'}</p>
                    <button
                        onClick={() => refetch()}
                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold"
                    >
                        Retry Fetch
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPatients.map((patient) => (
                        <div
                            key={patient.id}
                            onClick={() => navigate(`/patients/${patient.id}`)}
                            className="card group hover:border-primary-200 transition-all cursor-pointer overflow-hidden p-0"
                        >
                            <div className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center font-bold text-primary-600">
                                            {patient.name?.[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 leading-tight">{patient.name}</h3>
                                            <p className="text-xs text-secondary-600 font-semibold">{patient.gender || 'Not Set'} • {patient.age || 'N/A'} Years</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleHistoryClick(patient);
                                            }}
                                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                            title="Medical History"
                                        >
                                            <ClipboardList size={18} />
                                        </button>
                                        <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </div>
                                </div>


                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <Phone size={14} className="text-gray-400" />
                                        {patient.phone}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <Calendar size={14} className="text-gray-400" />
                                        Last Visit: {patient.Appointments && patient.Appointments.length > 0
                                            ? patient.Appointments[patient.Appointments.length - 1].appointmentDate
                                            : 'No visits yet'}
                                    </div>
                                </div>

                                {patient.history && (
                                    <div className="pt-2">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Medical History</p>
                                        <p className="text-sm text-gray-600 line-clamp-2">{patient.history}</p>
                                    </div>
                                )}
                            </div>

                            <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between group-hover:bg-primary-50 transition-colors">
                                <span className="text-xs font-bold text-primary-600">{patient.Appointments?.length || 0} Total Visits</span>
                                <ChevronRight size={16} className="text-gray-400 group-hover:text-primary-600 translate-x-0 group-hover:translate-x-1 transition-all" />
                            </div>
                        </div>
                    ))}

                    {filteredPatients.length === 0 && (
                        <div className="col-span-full py-12 text-center card bg-white">
                            <Users size={48} className="mx-auto text-gray-200 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900">No patients found</h3>
                            <p className="text-gray-500">No records matching your search were found.</p>
                        </div>
                    )}
                </div>
            )}

            <PatientHistoryModal
                isOpen={isHistoryModalOpen}
                onClose={handleCloseModal}
                onSave={handleHistorySave}
                patient={fullPatientDetail || (patients?.find(p => p.id === selectedPatientId) as Patient | null)}
                isPending={updatePatientMutation.isPending}
                isLoading={isLoadingDetail}
            />

        </div>
    );
};


export default Patients;
