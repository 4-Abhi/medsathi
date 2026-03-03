import React from 'react';
import {
    MoreHorizontal,
    Shield,
    ShieldOff,
    History,
    Key,
    UserX,
    UserCheck,
    Mail,
    Phone,
    Edit
} from 'lucide-react';
import { StaffMember } from '../../types/staff.types';
import { format } from 'date-fns';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Button } from "@/components/ui/button"

interface StaffTableProps {
    staff: StaffMember[];
    onGrantAccess: (staff: StaffMember) => void;
    onRevokeAccess: (staff: StaffMember) => void;
    onResetPassword: (staff: StaffMember) => void;
    onViewLogs: (staff: StaffMember) => void;
    onToggleStatus: (staff: StaffMember) => void;
    onEdit: (staff: StaffMember) => void;
}

const StaffTable: React.FC<StaffTableProps> = ({
    staff,
    onGrantAccess,
    onRevokeAccess,
    onResetPassword,
    onViewLogs,
    onToggleStatus,
    onEdit
}) => {
    return (
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm">
            <Table>
                <TableHeader className="bg-gray-50/50">
                    <TableRow className="border-gray-100">
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Staff Details</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Work Profile</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Portal Status</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Status</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Last Sync</TableHead>
                        <TableHead className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {staff.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-64 text-center">
                                <div className="flex flex-col items-center justify-center space-y-3">
                                    <div className="w-16 h-16 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-300">
                                        <ShieldOff className="w-8 h-8" />
                                    </div>
                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No staff profiles match these parameters.</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        staff.map((member) => (
                            <TableRow key={member.id} className="hover:bg-gray-50/50 transition-colors group border-gray-100">
                                <TableCell className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-lg">
                                            {member.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 leading-tight">{member.name}</p>
                                            <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {member.phone}</span>
                                                {member.email && <span className="flex items-center gap-1 opacity-50">•</span>}
                                                {member.email && <span className="flex items-center gap-1 lowercase tracking-normal font-medium">{member.email}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-700">
                                                {member.StaffCategory?.name || 'Unassigned'}
                                            </span>
                                            {member.specialization && (
                                                <span className="text-[9px] font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-lg border border-indigo-100/50 uppercase tracking-widest">
                                                    {member.specialization}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{member.shift.replace('_', ' ')}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    {member.User ? (
                                        <div className="flex flex-col gap-1">
                                            <span className="w-fit px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1.5">
                                                <Shield className="w-3 h-3" /> Enabled
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-black ml-1">@{member.User.username}</span>
                                        </div>
                                    ) : (
                                        <span className="w-fit px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-gray-50 text-gray-400 border border-gray-100 flex items-center gap-1.5">
                                            <ShieldOff className="w-3 h-3" /> Disabled
                                        </span>
                                    )}
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${member.status === 'ACTIVE'
                                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-lg shadow-indigo-100'
                                        : 'bg-red-50 text-red-600 border-red-100'
                                        }`}>
                                        {member.status}
                                    </span>
                                </TableCell>
                                <TableCell className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    {member.User?.lastLogin ? format(new Date(member.User.lastLogin), 'MMM d, h:mm a') : 'Never'}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl hover:bg-gray-100">
                                                <MoreHorizontal className="h-5 w-5 text-gray-400" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-56 rounded-2xl border-gray-100 shadow-2xl p-2">
                                            <DropdownMenuLabel className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 py-2">Operations</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => onEdit(member)} className="rounded-xl cursor-pointer py-3 font-bold text-gray-700 focus:bg-indigo-50 focus:text-indigo-600">
                                                <Edit className="mr-3 h-4 w-4" /> Edit Profile
                                            </DropdownMenuItem>

                                            {member.User ? (
                                                <>
                                                    <DropdownMenuItem onClick={() => onResetPassword(member)} className="rounded-xl cursor-pointer py-3 font-bold text-gray-700 focus:bg-indigo-50 focus:text-indigo-600">
                                                        <Key className="mr-3 h-4 w-4" /> Reset Portal Pass
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => onViewLogs(member)} className="rounded-xl cursor-pointer py-3 font-bold text-gray-700 focus:bg-indigo-50 focus:text-indigo-600">
                                                        <History className="mr-3 h-4 w-4" /> Access Logs
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator className="bg-gray-50 my-1" />
                                                    <DropdownMenuItem onClick={() => onRevokeAccess(member)} className="rounded-xl cursor-pointer py-3 font-bold text-red-600 focus:bg-red-50 focus:text-red-600">
                                                        <ShieldOff className="mr-3 h-4 w-4" /> Revoke Access
                                                    </DropdownMenuItem>
                                                </>
                                            ) : (
                                                <DropdownMenuItem
                                                    onClick={() => onGrantAccess(member)}
                                                    disabled={member.status === 'INACTIVE'}
                                                    className="rounded-xl cursor-pointer py-3 font-bold text-indigo-600 focus:bg-indigo-50 focus:text-indigo-600"
                                                >
                                                    <Shield className="mr-3 h-4 w-4" /> Provision Portal
                                                </DropdownMenuItem>
                                            )}

                                            <DropdownMenuSeparator className="bg-gray-50 my-1" />
                                            <DropdownMenuItem onClick={() => onToggleStatus(member)} className={`rounded-xl cursor-pointer py-3 font-bold ${member.status === 'ACTIVE' ? 'text-red-600 focus:bg-red-50' : 'text-emerald-600 focus:bg-emerald-50'}`}>
                                                {member.status === 'ACTIVE' ? <><UserX className="mr-3 h-4 w-4" /> Set Inactive</> : <><UserCheck className="mr-3 h-4 w-4" /> Restore Status</>}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default StaffTable;
