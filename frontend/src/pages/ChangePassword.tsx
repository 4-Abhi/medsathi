import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Key, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';

const ChangePassword: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [isPending, setIsPending] = useState(false);

    if (!user) return <Navigate to="/login" />;
    if (!user.passwordResetRequired) return <Navigate to="/dashboard" />;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.newPassword !== formData.confirmPassword) {
            return toast.error("Passwords don't match");
        }

        setIsPending(true);
        try {
            // Reusing reset-password logic or a dedicated profile update endpoint
            // For now, using a hypothetical profile endpoint or the reset password with current user id
            await axiosInstance.post(`/staff/${user.id}/reset-password`, {
                password: formData.newPassword,
                forceReset: false
            });

            toast.success("Password updated successfully! Please login again.");
            logout();
            navigate('/login');
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update password");
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-indigo-600 p-8 text-white text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
                        <Lock className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-black uppercase tracking-tight">Access Secured</h1>
                    <p className="text-indigo-100 text-sm mt-2 opacity-80 uppercase font-bold tracking-widest">Mandatory Password Update</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
                        <Shield className="w-5 h-5 text-amber-600 flex-shrink-0" />
                        <p className="text-xs text-amber-700 font-medium">
                            Our security policy requires you to change your temporary password before accessing the clinic portal.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">New Password</label>
                            <div className="relative">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="••••••••"
                                    value={formData.newPassword}
                                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Confirm Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="••••••••"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full mt-8 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
                    >
                        {isPending ? 'Updating...' : <><ArrowRight className="w-4 h-4" /> Secure Account</>}
                    </button>

                    <button
                        type="button"
                        onClick={() => logout()}
                        className="w-full mt-4 text-gray-400 font-bold uppercase tracking-widest text-[10px] hover:text-gray-600 transition-colors"
                    >
                        Logout and Return Later
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
