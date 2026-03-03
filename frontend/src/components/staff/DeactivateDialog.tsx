import React, { useState } from 'react';
import { AlertTriangle, ShieldX } from 'lucide-react';
import { StaffMember } from '../../types/staff.types';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface DeactivateDialogProps {
    staff: StaffMember | null;
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (id: string, reason: string) => void;
    isPending: boolean;
}

const DeactivateDialog: React.FC<DeactivateDialogProps> = ({ staff, isOpen, onClose, onConfirm, isPending }) => {
    const [reason, setReason] = useState('');
    const [otherReason, setOtherReason] = useState('');

    const handleConfirm = () => {
        if (staff) {
            onConfirm(staff.id, reason === 'OTHER' ? otherReason : reason);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md rounded-[2rem] border-gray-100 shadow-2xl p-0 overflow-hidden">
                <DialogHeader className="px-8 py-8 flex flex-col items-center text-center space-y-4 bg-red-50/30">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-red-600 shadow-sm border border-red-100/50 animate-pulse">
                        <AlertTriangle className="w-10 h-10" />
                    </div>
                    <div>
                        <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight">Deactivate Staff?</DialogTitle>
                        <p className="text-[10px] text-red-600 font-bold uppercase tracking-widest mt-1">Irreversible Access Revocation</p>
                    </div>
                </DialogHeader>

                <div className="px-8 py-6 space-y-6">
                    <p className="text-gray-500 text-center text-sm leading-relaxed px-2">
                        Deactivating <span className="font-black text-gray-900">{staff?.name}</span> will automatically <span className="text-red-600 font-black underline decoration-red-200 decoration-2 underline-offset-4">revoke all portal access</span>. This action is reversible but takes immediate effect.
                    </p>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Reason for Deactivation</label>
                            <Select
                                value={reason}
                                onValueChange={setReason}
                            >
                                <SelectTrigger className="h-14 px-6 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-red-500/5 focus:border-red-500 transition-all font-bold text-gray-900">
                                    <SelectValue placeholder="Select a reason..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100 shadow-2xl p-1">
                                    <SelectItem value="RESIGNED" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-red-50 focus:text-red-600">RESIGNATION</SelectItem>
                                    <SelectItem value="TERMINATED" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-red-50 focus:text-red-600">TERMINATION</SelectItem>
                                    <SelectItem value="ON_LEAVE" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-red-50 focus:text-red-600">LONG TERM LEAVE</SelectItem>
                                    <SelectItem value="SECURITY_BREACH" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-red-50 focus:text-red-600">SECURITY BREACH</SelectItem>
                                    <SelectItem value="OTHER" className="rounded-xl py-3 cursor-pointer font-bold focus:bg-red-50 focus:text-red-600">OTHER REASON</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {reason === 'OTHER' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Details</label>
                                <Textarea
                                    className="px-6 py-4 rounded-2xl border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-red-500/5 focus:border-red-500 transition-all font-bold text-gray-900"
                                    placeholder="Please specify why this staff member is being deactivated..."
                                    rows={3}
                                    value={otherReason}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setOtherReason(e.target.value)}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="px-8 py-6 flex-col sm:flex-row gap-3 bg-gray-50/50 border-t border-gray-50">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClose}
                        className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-900 transition-colors"
                    >
                        Keep Active
                    </Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={!reason || (reason === 'OTHER' && !otherReason) || isPending}
                        className="flex-1 h-14 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-red-100 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isPending ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <><ShieldX className="w-4 h-4" /> Confirm Deactivation</>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DeactivateDialog;
