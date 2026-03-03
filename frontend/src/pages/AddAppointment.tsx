import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateAppointment } from '../hooks/api/useAppointments';
import { useDoctors } from '../hooks/api/useStaff';
import { useSettings } from '../hooks/api/useSettings';
import { appointmentSchema, AppointmentFormData } from '../schema/appointment.schema';
import { patientService } from '../services/patientService';
import {
    ChevronLeft,
    User,
    Phone,
    Stethoscope,
    Calendar as CalendarIcon,
    Clock,
    FileText,
    Bell,
    Check,
    UserCheck,
    IndianRupee
} from 'lucide-react';
import toast from 'react-hot-toast';

const AddAppointment: React.FC = () => {
    const navigate = useNavigate();
    const createAppointment = useCreateAppointment();
    const [isExistingPatient, setIsExistingPatient] = useState(false);

    // Fetch only DOCTORs
    const { data: doctors = [], isLoading: isLoadingDoctors } = useDoctors();

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        control,
        formState: { errors }
    } = useForm<AppointmentFormData>({
        resolver: zodResolver(appointmentSchema),
        defaultValues: {
            patientName: '',
            phone: '',
            doctorId: '',
            doctorName: '',
            date: new Date().toISOString().split('T')[0],
            time: '10:00',
            duration: 30,
            purpose: '',
            notes: '',
            shouldRemind: true,
            reminderMethod: 'SMS',
            reminderLeadTime: '24 hours before',
            status: 'SCHEDULED'
        }
    });

    const { data: settings } = useSettings();
    const shouldRemind = watch('shouldRemind');
    const phoneNumber = useWatch({ control, name: 'phone' });
    const startTime = watch('time');
    const duration = watch('duration') || 30;

    useEffect(() => {
        if (settings?.settings?.defaultAppointmentDuration) {
            setValue('duration', settings.settings.defaultAppointmentDuration);
        }
    }, [settings, setValue]);

    const calculateEndTime = (start: string, dur: number) => {
        if (!start) return '';
        const [hours, mins] = start.split(':').map(Number);
        const totalMins = hours * 60 + mins + dur;
        const h = Math.floor(totalMins / 60) % 24;
        const m = totalMins % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const endTime = calculateEndTime(startTime, duration);

    useEffect(() => {
        const searchPatient = async () => {
            if (phoneNumber?.length === 10) {
                try {
                    const patient = await patientService.searchPatient(phoneNumber);
                    if (patient) {
                        setValue('patientName', patient.name);
                        setIsExistingPatient(true);
                        toast.success('Existing patient found!', { id: 'patient-found' });
                    } else {
                        setIsExistingPatient(false);
                    }
                } catch (error) {
                    console.error('Search patient error:', error);
                    setIsExistingPatient(false);
                }
            } else {
                setIsExistingPatient(false);
            }
        };

        const timeoutId = setTimeout(searchPatient, 500);
        return () => clearTimeout(timeoutId);
    }, [phoneNumber, setValue]);

    const onSubmit = (data: AppointmentFormData) => {
        const selectedDoctor = doctors.find(d => d.id === data.doctorId);
        if (selectedDoctor) {
            data.doctorName = selectedDoctor.specialization
                ? `Dr. ${selectedDoctor.name} – ${selectedDoctor.specialization}`
                : `Dr. ${selectedDoctor.name} (${selectedDoctor.StaffCategory?.name || 'General'})`;
        }

        createAppointment.mutate(data, {
            onSuccess: () => {
                navigate('/appointments');
            }
        });
    };

    return (
        <div className="w-full space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-100 transition-all text-gray-500"
                >
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Add New Appointment</h1>
                    <p className="text-gray-500">Enter patient details to schedule a visit</p>
                </div>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Phone Number */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="tel"
                                    {...register('phone')}
                                    maxLength={10}
                                    className={`input input-with-icon ${errors.phone ? 'border-red-300' : ''}`}
                                    placeholder="10-digit mobile number"
                                />
                                {isExistingPatient && (
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-semibold">
                                        <UserCheck size={12} />
                                        Existing
                                    </div>
                                )}
                            </div>
                            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                        </div>

                        {/* Patient Name */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Patient Name</label>
                            <div className="relative">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    {...register('patientName')}
                                    className={`input input-with-icon ${errors.patientName ? 'border-red-300' : ''}`}
                                    placeholder="e.g. Rahul Verma"
                                />
                            </div>
                            {errors.patientName && <p className="text-xs text-red-500 mt-1">{errors.patientName.message}</p>}
                        </div>

                        {/* Doctor Selection */}
                        <div className="md:col-span-2 space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Doctor</label>
                            <div className="relative">
                                <Stethoscope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <select
                                    {...register('doctorId')}
                                    disabled={isLoadingDoctors}
                                    className={`input input-with-icon appearance-none bg-white disabled:bg-gray-50 disabled:cursor-wait ${errors.doctorId ? 'border-red-300' : ''}`}
                                >
                                    <option value="">{isLoadingDoctors ? 'Fetching doctors...' : 'Select Doctor'}</option>
                                    {doctors.map(doc => {
                                        const label = doc.specialization
                                            ? `Dr. ${doc.name} – ${doc.specialization}`
                                            : `Dr. ${doc.name} (${doc.StaffCategory?.name || 'General'})`;
                                        return (
                                            <option key={doc.id} value={doc.id}>
                                                {label}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                            {errors.doctorId && <p className="text-xs text-red-500 mt-1">{errors.doctorId.message}</p>}
                        </div>

                        {/* Appointment Date */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Appointment Date</label>
                            <div className="relative">
                                <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="date"
                                    {...register('date')}
                                    className={`input input-with-icon ${errors.date ? 'border-red-300' : ''}`}
                                />
                            </div>
                            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
                        </div>

                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Appointment Time */}
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">Start Time</label>
                                <div className="relative">
                                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="time"
                                        {...register('time')}
                                        className={`input input-with-icon ${errors.time ? 'border-red-300' : ''}`}
                                    />
                                </div>
                                {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time.message}</p>}
                            </div>

                            {/* Duration */}
                            <div className="space-y-1.5">
                                <label className="block text-sm font-semibold text-gray-700">Duration</label>
                                <div className="relative">
                                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <select
                                        {...register('duration', { valueAsNumber: true })}
                                        className={`input input-with-icon appearance-none bg-white ${errors.duration ? 'border-red-300' : ''}`}
                                    >
                                        <option value={15}>15 mins</option>
                                        <option value={20}>20 mins</option>
                                        <option value={30}>30 mins</option>
                                        <option value={45}>45 mins</option>
                                        <option value={60}>60 mins</option>
                                        <option value={90}>90 mins</option>
                                        <option value={120}>120 mins</option>
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded">
                                        Ends at {endTime}
                                    </div>
                                </div>
                                {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration.message}</p>}
                            </div>
                        </div>

                        {/* Consultation Fee */}
                        <div className="md:col-span-1 space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Consultation Fee</label>
                            <div className="relative">
                                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="number"
                                    {...register('consultationFee', { valueAsNumber: true })}
                                    className={`input input-with-icon ${errors.consultationFee ? 'border-red-300' : ''}`}
                                    placeholder="0.00"
                                    step="0.01"
                                />
                            </div>
                            {errors.consultationFee && <p className="text-xs text-red-500 mt-1">{errors.consultationFee.message}</p>}
                        </div>

                        {/* Purpose */}
                        <div className="md:col-span-1 space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Purpose</label>
                            <div className="relative">
                                <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    {...register('purpose')}
                                    className={`input input-with-icon ${errors.purpose ? 'border-red-300' : ''}`}
                                    placeholder="Reason for visit"
                                />
                            </div>
                            {errors.purpose && <p className="text-xs text-red-500 mt-1">{errors.purpose.message}</p>}
                        </div>

                        {/* Internal Notes */}
                        <div className="md:col-span-2 space-y-1.5">
                            <label className="block text-sm font-semibold text-gray-700">Internal Notes</label>
                            <div className="relative">
                                <FileText className="absolute left-3.5 top-3 text-gray-400" size={18} />
                                <textarea
                                    {...register('notes')}
                                    className={`input input-with-icon min-h-[100px] pt-2 ${errors.notes ? 'border-red-300' : ''}`}
                                    placeholder="Private notes for clinic use..."
                                ></textarea>
                            </div>
                            {errors.notes && <p className="text-xs text-red-500 mt-1">{errors.notes.message}</p>}
                        </div>

                        {/* Reminder Settings */}
                        <div className={`md:col-span-2 space-y-4 p-6 rounded-2xl border transition-all ${shouldRemind ? 'bg-primary-50 border-primary-200 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                            {/* ... (Reminder settings UI) ... */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors ${shouldRemind ? 'bg-white text-primary-600' : 'bg-gray-100 text-gray-400'}`}>
                                        <Bell size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Automated Reminder</p>
                                        <p className="text-xs text-gray-500">Send reminder message to patient</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...register('shouldRemind')}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                </label>
                            </div>

                            {shouldRemind && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-primary-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold text-primary-700 uppercase tracking-wider">Method</label>
                                        <select
                                            {...register('reminderMethod')}
                                            className="input bg-white h-10 text-sm"
                                        >
                                            <option value="SMS">SMS Message</option>
                                            <option value="WhatsApp">WhatsApp Message</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-bold text-primary-700 uppercase tracking-wider">Timing</label>
                                        <select
                                            {...register('reminderLeadTime')}
                                            className="input bg-white h-10 text-sm"
                                        >
                                            <option value="1 hour before">1 hour before</option>
                                            <option value="2 hours before">2 hours before</option>
                                            <option value="12 hours before">12 hours before</option>
                                            <option value="24 hours before">24 hours before</option>
                                            <option value="2 days before">2 days before</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
                        <button
                            type="submit"
                            disabled={createAppointment.isPending}
                            className="btn-primary flex-1 py-3 text-lg"
                        >
                            {createAppointment.isPending ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Saving...
                                </span>
                            ) : (
                                <>
                                    <Check size={20} /> Save Appointment
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="btn-secondary flex-1 py-3 text-lg"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddAppointment;

