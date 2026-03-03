import React, { useState } from 'react';
import { History, Clock, Activity } from 'lucide-react';
import { StaffMember } from '../../types/staff.types';
import { useStaffActivityLogs } from '../../hooks/api/useStaff';
import { format } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ActivityLogModalProps {
    staff: StaffMember | null;
    isOpen: boolean;
    onClose: () => void;
}

const ActivityLogModal: React.FC<ActivityLogModalProps> = ({ staff, isOpen, onClose }) => {
    const [page, setPage] = useState(1);
    const { data, isLoading } = useStaffActivityLogs(staff?.id || '', page);

    const getActionColor = (action: string) => {
        if (action.includes('LOGIN')) return 'text-blue-600 bg-blue-50 border-blue-100';
        if (action.includes('GRANTED')) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
        if (action.includes('REVOKED') || action.includes('STATUS_INACTIVE')) return 'text-red-600 bg-red-50 border-red-100';
        return 'text-gray-600 bg-gray-50 border-gray-100';
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-2xl rounded-[2.5rem] border-gray-100 shadow-2xl p-0 overflow-hidden flex flex-col max-h-[85vh]">
                <DialogHeader className="px-10 py-8 border-b border-gray-50 flex flex-row items-center gap-5 bg-gray-50/50">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                        <History className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                        <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight line-clamp-1">Activity Audit: {staff?.name}</DialogTitle>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Portal ID: @{staff?.User?.username || 'NO PORTAL'}</p>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-32 gap-4">
                            <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                            <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Retrieving Secure Logs...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {data?.logs && data.logs.length > 0 ? (
                                data.logs.map((log) => (
                                    <div key={log.id} className="group p-6 rounded-[2rem] border border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/20 transition-all flex gap-6">
                                        <div className={`mt-1 w-12 h-12 rounded-2.5xl border flex items-center justify-center flex-shrink-0 ${getActionColor(log.action)}`}>
                                            <Activity className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900 tracking-tight uppercase">{log.action.replace(/_/g, ' ')}</p>
                                                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {format(new Date(log.timestamp), 'MMM d, h:mm a')}</span>
                                                        {log.ipAddress && <span>• IP: {log.ipAddress}</span>}
                                                    </div>
                                                </div>
                                            </div>

                                            {log.details && (
                                                <div className="mt-4 p-4 bg-gray-50/80 rounded-xl border border-gray-100/50">
                                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Technical Details</p>
                                                    <pre className="text-[10px] font-mono text-indigo-400 overflow-x-auto whitespace-pre-wrap">
                                                        {JSON.stringify(log.details, null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-20 bg-gray-50/50 rounded-[3rem] border border-dashed border-gray-200">
                                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                        <Activity className="w-10 h-10 text-gray-200" />
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">No activity footprints identified.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {data?.pagination && data.pagination.totalPages > 1 && (
                    <div className="px-10 py-6 border-t border-gray-50 bg-gray-50/30 flex items-center justify-between">
                        <p className="text-[10px] text-gray-400 font-black tracking-widest uppercase">
                            Log Set {page} <span className="text-gray-300 opacity-50">/</span> {data.pagination.totalPages}
                        </p>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="h-10 px-6 rounded-xl border-gray-100 font-black uppercase text-[10px] tracking-widest transition-all"
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page === data.pagination.totalPages}
                                onClick={() => setPage(page + 1)}
                                className="h-10 px-6 rounded-xl border-gray-100 font-black uppercase text-[10px] tracking-widest transition-all"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default ActivityLogModal;
