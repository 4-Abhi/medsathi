import React, { useEffect } from 'react';
import { useSettings, useUpdateSettings } from '../hooks/api/useSettings.js';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { settingsSchema, SettingsFormData } from '../schema/settings.schema';
import {
    Save,
    Building,
    Bell,
    MessageSquare,
    CreditCard,
    Upload,
    Check,
    AlertTriangle,
    Zap,
    Variable
} from 'lucide-react';
import toast from 'react-hot-toast';

const Settings: React.FC = () => {
    const { data: settingsData, isLoading: loading } = useSettings();
    const updateSettings = useUpdateSettings();

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm<SettingsFormData>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            profile: {
                clinicName: '',
                phone: '',
                address: ''
            },
            settings: {
                defaultShouldRemind: true,
                defaultReminderTiming: '24 hours before',
                defaultReminderMethod: 'SMS',
                messageTemplate: 'Hello {patient}, your appointment is on {date} at {time}.',
                smsProvider: 'Twilio',
                smsApiKey: '',
                smsConfigured: false
            }
        }
    });

    const defaultShouldRemind = watch('settings.defaultShouldRemind');
    const defaultReminderMethod = watch('settings.defaultReminderMethod');
    const smsConfigured = watch('settings.smsConfigured');

    useEffect(() => {
        if (settingsData && settingsData.profile && settingsData.settings) {
            reset({
                profile: {
                    clinicName: settingsData.profile.clinicName || '',
                    phone: settingsData.profile.phone || '',
                    address: settingsData.profile.address || ''
                },
                settings: {
                    ...settingsData.settings,
                    smsApiKey: settingsData.settings.smsApiKey || '',
                    messageTemplate: settingsData.settings.messageTemplate || '',
                    smsProvider: settingsData.settings.smsProvider || 'Twilio',
                    smsConfigured: settingsData.settings.smsConfigured || false
                }
            });
        }
    }, [settingsData, reset]);

    const onSubmit = (data: SettingsFormData) => {
        updateSettings.mutate({
            profile: data.profile,
            settings: {
                ...data.settings,
                address: data.profile.address
            }
        }, {
            onSuccess: () => {
                toast.success('Settings updated successfully!');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to update settings.');
            }
        });
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

    return (
        <div className="w-full space-y-8 pb-12">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500">Configure your clinic profile and communication preferences</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* 1. Clinic Information */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-gray-900">
                        <Building size={20} className="text-primary-600" />
                        <h2 className="text-lg font-bold">Clinic Information</h2>
                    </div>
                    <div className="card space-y-6">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="w-full md:w-1/3 space-y-4 text-center">
                                <div className="w-32 h-32 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center mx-auto group cursor-pointer hover:border-primary-400 hover:bg-white transition-all">
                                    <Upload className="text-gray-400 group-hover:text-primary-600 mb-2" size={24} />
                                    <p className="text-xs font-bold text-gray-400 group-hover:text-primary-600 uppercase">Upload Logo</p>
                                </div>
                                <p className="text-xs text-gray-500">Recommended: 400x400px</p>
                            </div>
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-gray-700">Clinic Name</label>
                                    <input
                                        type="text"
                                        {...register('profile.clinicName')}
                                        className={`input ${errors.profile?.clinicName ? 'border-red-300' : ''}`}
                                    />
                                    {errors.profile?.clinicName && <p className="text-xs text-red-500 mt-1">{errors.profile.clinicName.message}</p>}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-gray-700">Phone Number</label>
                                    <input
                                        type="tel"
                                        {...register('profile.phone')}
                                        maxLength={10}
                                        className={`input ${errors.profile?.phone ? 'border-red-300' : ''}`}
                                    />
                                    {errors.profile?.phone && <p className="text-xs text-red-500 mt-1">{errors.profile.phone.message}</p>}
                                </div>
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="block text-sm font-semibold text-gray-700">Address</label>
                                    <textarea
                                        {...register('profile.address')}
                                        className={`input min-h-[100px] ${errors.profile?.address ? 'border-red-300' : ''}`}
                                    ></textarea>
                                    {errors.profile?.address && <p className="text-xs text-red-500 mt-1">{errors.profile.address.message}</p>}
                                </div>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button type="submit" disabled={updateSettings.isPending} className="btn-primary">
                                {updateSettings.isPending ? 'Saving...' : <><Save size={18} /> Save Profile</>}
                            </button>
                        </div>
                    </div>
                </section>

                {/* 2. Default Reminder Settings */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-gray-900">
                        <Bell size={20} className="text-primary-600" />
                        <h2 className="text-lg font-bold">Default Reminder Settings</h2>
                    </div>
                    <div className="card space-y-6">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                            <div>
                                <p className="text-sm font-bold text-gray-900">Enable Automated Reminders</p>
                                <p className="text-xs text-gray-500">Turn reminders on by default for new appointments</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    {...register('settings.defaultShouldRemind')}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">Default Reminder Timing</label>
                                <select
                                    {...register('settings.defaultReminderTiming')}
                                    className="input"
                                >
                                    <option value="24 hours before">24 hours before</option>
                                    <option value="12 hours before">12 hours before</option>
                                    <option value="2 hours before">2 hours before</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">Delivery Method</label>
                                <div className="flex gap-4">
                                    <label
                                        onClick={() => register('settings.defaultReminderMethod').onChange({ target: { name: 'settings.defaultReminderMethod', value: 'SMS' } } as any)}
                                        className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${defaultReminderMethod === 'SMS' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-100 hover:border-gray-200'}`}
                                    >
                                        <input type="radio" {...register('settings.defaultReminderMethod')} value="SMS" className="hidden" />
                                        <span>SMS</span>
                                    </label>
                                    <label
                                        onClick={() => register('settings.defaultReminderMethod').onChange({ target: { name: 'settings.defaultReminderMethod', value: 'WhatsApp' } } as any)}
                                        className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${defaultReminderMethod === 'WhatsApp' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-100 hover:border-gray-200'}`}
                                    >
                                        <input type="radio" {...register('settings.defaultReminderMethod')} value="WhatsApp" className="hidden" />
                                        <span>WhatsApp (Pro)</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-semibold text-gray-700">Default Message Template</label>
                                <div className="flex items-center gap-1 text-[10px] bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                    <Variable size={10} /> Dynamic Variables
                                </div>
                            </div>
                            <textarea
                                {...register('settings.messageTemplate')}
                                className={`input min-h-[120px] font-mono text-sm leading-relaxed ${errors.settings?.messageTemplate ? 'border-red-300' : ''}`}
                                placeholder="Hi {{patient_name}}, your appointment with {{doctor_name}} is on {{date}} at {{time}}."
                            ></textarea>
                            {errors.settings?.messageTemplate && <p className="text-xs text-red-500 mt-1">{errors.settings.messageTemplate.message}</p>}
                            <div className="flex flex-wrap gap-2 mt-2">
                                {['patient_name', 'doctor_name', 'date', 'time'].map(v => (
                                    <span key={v} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px] font-mono border border-gray-200">
                                        {"{{" + v + "}}"}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. SMS Integration */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-gray-900">
                        <MessageSquare size={20} className="text-secondary-600" />
                        <h2 className="text-lg font-bold">SMS Integration</h2>
                    </div>
                    <div className="card space-y-6">
                        {!smsConfigured && (
                            <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-3">
                                <AlertTriangle className="text-orange-500 shrink-0" size={20} />
                                <div>
                                    <p className="text-sm font-bold text-orange-900">SMS Gateway Not Configured</p>
                                    <p className="text-xs text-orange-700">Reminders will not be sent until you provide a valid API key.</p>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">SMS Provider</label>
                                <select
                                    {...register('settings.smsProvider')}
                                    className="input"
                                >
                                    <option value="Twilio">Twilio</option>
                                    <option value="MSG91">MSG91</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">API Key</label>
                                <input
                                    type="password"
                                    {...register('settings.smsApiKey')}
                                    placeholder="••••••••••••••••"
                                    className="input"
                                />
                            </div>
                        </div>
                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button type="button" className="btn-secondary text-sm">Test SMS</button>
                        </div>
                    </div>
                </section>

                {/* 4. Billing & Plan */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-gray-900">
                        <CreditCard size={20} className="text-primary-600" />
                        <h2 className="text-lg font-bold">Billing & Plan</h2>
                    </div>
                    <div className="card space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-primary-900">Professional Plan</h3>
                                <p className="text-gray-500 text-sm">Current period: Feb 1 - Mar 1</p>
                            </div>
                            <button type="button" className="px-6 py-2 bg-primary-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-all flex items-center gap-2">
                                <Zap size={16} /> Upgrade Plan
                            </button>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-gray-700">Appointment Usage</span>
                                <span className="font-bold text-primary-600">120 / 500 Appointments</span>
                            </div>
                            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200 p-0.5">
                                <div
                                    className="h-full rounded-full transition-all duration-1000 bg-primary-500"
                                    style={{ width: `24%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-500">You have used 24% of your monthly appointment allowance.</p>
                        </div>
                    </div>
                </section>
            </form>
        </div>
    );
};

export default Settings;
