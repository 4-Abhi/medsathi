import React, { useState, useRef, useEffect } from 'react';
import { Search, User, Phone, Check, ChevronDown, X } from 'lucide-react';
import { Patient } from '../../types';

interface PatientSearchableSelectProps {
    patients: Patient[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

const PatientSearchableSelect: React.FC<PatientSearchableSelectProps> = ({
    patients,
    value,
    onChange,
    placeholder = 'Search patient by name or phone...'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedPatient = patients.find(p => p.id === value);

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone.includes(searchTerm)
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id: string) => {
        onChange(id);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between input h-12 w-full font-bold cursor-pointer transition-all border-2 ${isOpen ? 'border-primary-500 ring-4 ring-primary-500/10' : 'border-gray-100 hover:border-gray-200'}`}
            >
                <div className="flex items-center gap-3 overflow-hidden">
                    {selectedPatient ? (
                        <>
                            <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-[10px] text-primary-600 shrink-0 uppercase">
                                {selectedPatient.name[0]}
                            </div>
                            <span className="truncate text-gray-900">{selectedPatient.name} <span className="text-gray-400 font-medium ml-1">({selectedPatient.phone})</span></span>
                        </>
                    ) : (
                        <span className="text-gray-400 font-medium">{placeholder}</span>
                    )}
                </div>
                <ChevronDown size={18} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top">
                    {/* Search Bar */}
                    <div className="p-4 border-b border-gray-50 bg-gray-50/30">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Search by name or number..."
                                className="w-full bg-white pl-10 pr-4 py-2.5 rounded-2xl text-sm font-bold border border-gray-100 focus:outline-none focus:border-primary-500 transition-all shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            />
                            {searchTerm && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setSearchTerm(''); }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg text-gray-400"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Results List */}
                    <div className="max-h-60 overflow-y-auto p-2">
                        {filteredPatients.length > 0 ? (
                            filteredPatients.map((p) => (
                                <div
                                    key={p.id}
                                    onClick={() => handleSelect(p.id)}
                                    className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${value === p.id ? 'bg-primary-50 text-primary-700' : 'hover:bg-gray-50 text-gray-700'}`}
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold shrink-0 ${value === p.id ? 'bg-primary-200' : 'bg-gray-100'}`}>
                                            <User size={14} />
                                        </div>
                                        <div className="overflow-hidden">
                                            <p className="font-bold text-sm truncate">{p.name}</p>
                                            <p className={`text-[10px] font-black uppercase tracking-widest opacity-60 flex items-center gap-1`}>
                                                <Phone size={10} /> {p.phone}
                                            </p>
                                        </div>
                                    </div>
                                    {value === p.id && <Check size={16} className="text-primary-600 shrink-0" />}
                                </div>
                            ))
                        ) : (
                            <div className="py-8 text-center">
                                <p className="text-sm font-bold text-gray-400">No patients found</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientSearchableSelect;
