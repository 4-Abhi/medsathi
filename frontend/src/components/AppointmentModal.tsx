import { X, UserCheck, Clock } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { appointmentSchema, AppointmentFormData } from '../schema/appointment.schema';
import { useEffect, useState } from 'react';
import { patientService } from '../services/patientService';
import { useDoctors } from '../hooks/api/useStaff';

interface AppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
}

const AppointmentModal: React.FC<AppointmentModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [isExistingPatient, setIsExistingPatient] = useState(false);
    const { data: doctors, isLoading: isLoadingDoctors } = useDoctors();

    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors }
    } = useForm<AppointmentFormData>({
        resolver: zodResolver(appointmentSchema),
        defaultValues: {
            patientName: '',
            phone: '',
            date: new Date().toISOString().split('T')[0],
            time: '10:00',
            purpose: '',
            notes: '',
            shouldRemind: true,
            reminderMethod: 'SMS',
            reminderLeadTime: '24 hours before',
            status: 'SCHEDULED'
        }
    });

    const phoneNumber = useWatch({ control, name: 'phone' });

    useEffect(() => {
        const searchPatient = async () => {
            if (phoneNumber?.length === 10) {
                try {
                    const patient = await patientService.searchPatient(phoneNumber);
                    if (patient) {
                        setValue('patientName', patient.name);
                        setIsExistingPatient(true);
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

    if (!isOpen) return null;

    const startTime = useWatch({ control, name: 'time' });
    const duration = useWatch({ control, name: 'duration' }) || 30;

    const calculateEndTime = (start: string, dur: number) => {
        if (!start) return '';
        const [hours, mins] = start.split(':').map(Number);
        const totalMins = hours * 60 + mins + dur;
        const h = Math.floor(totalMins / 60) % 24;
        const m = totalMins % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const endTime = calculateEndTime(startTime, duration);

    const handleFormSubmit = (data: AppointmentFormData) => {
        const selectedDoctor = doctors?.find(d => d.id === data.doctorId);
        if (selectedDoctor) {
            data.doctorName = selectedDoctor.specialization
                ? `Dr. ${selectedDoctor.name} – ${selectedDoctor.specialization}`
                : `Dr. ${selectedDoctor.name} (${selectedDoctor.StaffCategory?.name || 'General'})`;
        }
        onSubmit(data);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">New Appointment</h2>
                    <button onClick={onClose} type="button" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                            <div className="relative">
                                <input
                                    type="tel"
                                    {...register('phone')}
                                    maxLength={10}
                                    className={`input pr-24 ${errors.phone ? 'border-red-300' : ''}`}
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

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
                            <input
                                type="text"
                                {...register('patientName')}
                                className={`input ${errors.patientName ? 'border-red-300' : ''}`}
                                placeholder="e.g. Rahul Sharma"
                            />
                            {errors.patientName && <p className="text-xs text-red-500 mt-1">{errors.patientName.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor</label>
                            <select
                                {...register('doctorId')}
                                className={`input ${errors.doctorId ? 'border-red-300' : ''}`}
                                disabled={isLoadingDoctors}
                            >
                                <option value="">Select a doctor</option>
                                {doctors?.map(doc => {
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
                            {errors.doctorId && <p className="text-xs text-red-500 mt-1">{errors.doctorId.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    {...register('date')}
                                    className={`input ${errors.date ? 'border-red-300' : ''}`}
                                />
                                {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                <div className="relative">
                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="time"
                                        {...register('time')}
                                        className={`input pl-9 ${errors.time ? 'border-red-300' : ''}`}
                                    />
                                </div>
                                {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                            <div className="relative">
                                <select
                                    {...register('duration', { valueAsNumber: true })}
                                    className={`input appearance-none bg-white ${errors.duration ? 'border-red-300' : ''}`}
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
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (₹)</label>
                            <input
                                type="number"
                                {...register('consultationFee', { valueAsNumber: true })}
                                className={`input ${errors.consultationFee ? 'border-red-300' : ''}`}
                                placeholder="0.00"
                                step="0.01"
                            />
                            {errors.consultationFee && <p className="text-xs text-red-500 mt-1">{errors.consultationFee.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                            <input
                                type="text"
                                {...register('purpose')}
                                className={`input ${errors.purpose ? 'border-red-300' : ''}`}
                                placeholder="Short reason for visit"
                            />
                            {errors.purpose && <p className="text-xs text-red-500 mt-1">{errors.purpose.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Internal Notes</label>
                            <textarea
                                {...register('notes')}
                                className={`input min-h-[80px] ${errors.notes ? 'border-red-300' : ''}`}
                                placeholder="Private notes for the clinic..."
                            ></textarea>
                            {errors.notes && <p className="text-xs text-red-500 mt-1">{errors.notes.message}</p>}
                        </div>
                    </div>

                    <div className="pt-2">
                        <button type="submit" className="btn-primary w-full py-3">
                            Schedule Appointment
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AppointmentModal;

