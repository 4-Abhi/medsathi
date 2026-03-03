import React, { useState, useEffect } from 'react';
import { Shield, Key, User as UserIcon, CheckCircle2 } from 'lucide-react';
import { StaffMember } from '../../types/staff.types';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface GrantAccessModalProps {
    staff: StaffMember | null;
    isOpen: boolean;
    onClose: () => void;
    onGrant: (id: string, details: any) => void;
    isPending: boolean;
}

const GrantAccessModal: React.FC<GrantAccessModalProps> = ({ staff, isOpen, onClose, onGrant, isPending }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'RECEPTIONIST'
    });

    useEffect(() => {
        if (staff) {
            setFormData(prev => ({
                ...prev,
                role: staff.StaffCategory?.defaultPortalRole || 'RECEPTIONIST'
            }));
        }
    }, [staff]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (staff) {
            onGrant(staff.id, formData);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md rounded-[2rem] border-gray-100 shadow-2xl p-0 overflow-hidden">
                <DialogHeader className="px-8 py-6 border-b border-gray-50 flex flex-row items-center gap-4 bg-indigo-50/30">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                        <Shield className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <DialogTitle className="text-xl font-black text-gray-900 tracking-tight">Grant Portal Access</DialogTitle>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-0.5">Security Provisioning</p>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Staff Member</p>
                            <p className="text-lg font-black text-gray-900 leading-tight">{staff?.name}</p>
                            <p className="text-xs text-gray-500 font-bold">{staff?.StaffCategory?.name || 'Unassigned'}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-black">
                            {staff?.name.charAt(0)}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                <UserIcon className="w-3.5 h-3.5" /> System Username
                            </label>
                            <Input
                                required
                                className="h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900"
                                placeholder="e.g., john_doe"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                <Key className="w-3.5 h-3.5" /> Initial Password
                            </label>
                            <Input
                                type="password"
                                required
                                minLength={6}
                                className="h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Access Permission Mapping</label>
                            <Select
                                value={formData.role}
                                onValueChange={(value) => setFormData({ ...formData, role: value })}
                            >
                                <SelectTrigger className="h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-bold text-gray-900">
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100 shadow-2xl p-1">
                                    <SelectItem value="DOCTOR" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-indigo-50 focus:text-indigo-600">DOCTOR LEVEL</SelectItem>
                                    <SelectItem value="RECEPTIONIST" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-indigo-50 focus:text-indigo-600">RECEPTIONIST LEVEL</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-3 pt-4 border-t border-gray-50 mt-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-900 transition-colors"
                        >
                            Cancel Provisioning
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isPending ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <><CheckCircle2 className="w-4 h-4" /> Finalize Access</>
                            )}
                        </Button>
                    </DialogFooter>

                    <p className="text-[10px] text-gray-400 text-center font-bold uppercase tracking-widest opacity-60">
                        User will be required to change password on first login
                    </p>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default GrantAccessModal;
