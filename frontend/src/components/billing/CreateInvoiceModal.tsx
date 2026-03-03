import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, ChevronRight, ChevronLeft, Calculator, User, UserCheck, Stethoscope } from 'lucide-react';
import { useCreateInvoice } from '../../hooks/api/useBilling';
import { usePatients } from '../../hooks/api/usePatients';
import { useDoctors } from '../../hooks/api/useStaff';
import PatientSearchableSelect from './PatientSearchableSelect';
import { Appointment, Patient } from '../../types';
import toast from 'react-hot-toast';

interface CreateInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialAppointment?: Appointment | null;
}

interface InvoiceItemForm {
    serviceName: string;
    quantity: number;
    unitPrice: number;
}

const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({ isOpen, onClose, initialAppointment }) => {
    const [step, setStep] = useState(1);
    const [selectedPatientId, setSelectedPatientId] = useState<string>('');
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
    const [items, setItems] = useState<InvoiceItemForm[]>([{ serviceName: '', quantity: 1, unitPrice: 0 }]);
    const [discountAmount, setDiscountAmount] = useState(0);
    const [paidAmount, setPaidAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [useCustomBilling, setUseCustomBilling] = useState(false);
    const [billingName, setBillingName] = useState('');
    const [billingPhone, setBillingPhone] = useState('');
    const [notes, setNotes] = useState('');

    const { data: patients = [] } = usePatients();
    const { data: doctors = [] } = useDoctors();
    const createInvoiceMutation = useCreateInvoice();

    const subtotal = items.reduce((sum: number, item: InvoiceItemForm) => sum + (item.quantity * item.unitPrice), 0);
    const totalAmount = subtotal - discountAmount;

    useEffect(() => {
        if (isOpen) {
            if (initialAppointment) {
                setSelectedPatientId(initialAppointment.PatientId || '');
                setSelectedDoctorId(initialAppointment.doctorId || '');
                setItems([{
                    serviceName: initialAppointment.purpose || 'Consultation',
                    quantity: 1,
                    unitPrice: initialAppointment.consultationFee || 0
                }]);
                setStep(2); // Jump to items for quick billing
            } else {
                setStep(1);
                setSelectedPatientId('');
                setSelectedDoctorId('');
                setItems([{ serviceName: '', quantity: 1, unitPrice: 0 }]);
            }
            setDiscountAmount(0);
            setPaidAmount(0);
            setUseCustomBilling(false);
            setBillingName('');
            setBillingPhone('');
            setNotes('');
        }
    }, [isOpen, initialAppointment]);

    if (!isOpen) return null;

    const addItem = () => setItems([...items, { serviceName: '', quantity: 1, unitPrice: 0 }]);
    const removeItem = (index: number) => setItems(items.filter((_: InvoiceItemForm, i: number) => i !== index));
    const updateItem = (index: number, field: keyof InvoiceItemForm, value: string | number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const handleCreate = () => {
        if (!selectedPatientId) return toast.error('Please select a patient');
        if (items.some(i => !i.serviceName || i.unitPrice <= 0)) return toast.error('Please fill all item details correctly');

        createInvoiceMutation.mutate({
            patientId: selectedPatientId,
            doctorId: selectedDoctorId || undefined,
            items,
            discountAmount,
            paidAmount,
            paymentMethod,
            billingName: useCustomBilling ? billingName : undefined,
            billingPhone: useCustomBilling ? billingPhone : undefined,
            notes
        }, {
            onSuccess: () => {
                toast.success('Invoice created successfully');
                onClose();
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'Failed to create invoice');
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[90vh] animate-in zoom-in fade-in duration-200">
                {/* Header */}
                <div className="p-8 border-b border-gray-50 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900">Create New Invoice</h2>
                        <div className="flex items-center gap-2 mt-2">
                            {[1, 2, 3].map(s => (
                                <div key={s} className={`h-1.5 rounded-full transition-all ${step === s ? 'w-8 bg-primary-600' : 'w-2 bg-gray-100'}`}></div>
                            ))}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-2xl transition-all">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 pt-4">
                    {step === 1 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                            <div>
                                <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                                    <UserCheck size={20} className="text-primary-600" />
                                    Select Patient & Doctor
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Patient</label>
                                        <PatientSearchableSelect
                                            patients={patients}
                                            value={selectedPatientId}
                                            onChange={setSelectedPatientId}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Attending Doctor (Optional)</label>
                                        <select
                                            value={selectedDoctorId}
                                            onChange={(e) => setSelectedDoctorId(e.target.value)}
                                            className="input h-12 w-full font-bold focus:ring-0"
                                        >
                                            <option value="">None / System</option>
                                            {doctors.map((d: any) => (
                                                <option key={d.id} value={d.id}>Dr. {d.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Custom Billing Toggle */}
                                    <div className="pt-2">
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <div onClick={() => setUseCustomBilling(!useCustomBilling)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${useCustomBilling ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                                                <User size={18} />
                                            </div>
                                            <div className="flex-1" onClick={() => setUseCustomBilling(!useCustomBilling)}>
                                                <p className="text-sm font-bold text-gray-900 leading-tight">Different Billing Recipient?</p>
                                                <p className="text-xs text-gray-500">For family members or alternate contact</p>
                                            </div>
                                            <div className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={useCustomBilling}
                                                    onChange={() => setUseCustomBilling(!useCustomBilling)}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                            </div>
                                        </label>

                                        {useCustomBilling && (
                                            <div className="mt-4 grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                                <div className="space-y-1.5">
                                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Billing Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Family Name"
                                                        className="input h-11 w-full text-sm font-bold"
                                                        value={billingName}
                                                        onChange={(e) => setBillingName(e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Billing Phone</label>
                                                    <input
                                                        type="tel"
                                                        placeholder="Phone number"
                                                        className="input h-11 w-full text-sm font-bold"
                                                        value={billingPhone}
                                                        onChange={(e) => setBillingPhone(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                    <Stethoscope size={20} className="text-primary-600" />
                                    Services & Fees
                                </h3>
                                <button onClick={addItem} className="flex items-center gap-1 text-xs font-black text-primary-600 hover:text-primary-700 transition-colors">
                                    <Plus size={16} /> Add Item
                                </button>
                            </div>

                            <div className="space-y-3">
                                {items.map((item: InvoiceItemForm, idx: number) => (
                                    <div key={idx} className="flex gap-2 items-start bg-gray-50/50 p-4 rounded-3xl group border border-transparent hover:border-gray-200 transition-all">
                                        <div className="flex-1">
                                            <input
                                                placeholder="Service Name (e.g. Consultation)"
                                                className="bg-transparent w-full text-sm font-bold placeholder:text-gray-300 focus:outline-none"
                                                value={item.serviceName}
                                                onChange={(e) => updateItem(idx, 'serviceName', e.target.value)}
                                            />
                                        </div>
                                        <div className="w-16">
                                            <input
                                                type="number"
                                                placeholder="Qty"
                                                className="bg-transparent w-full text-sm font-black text-center focus:outline-none"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 0)}
                                            />
                                        </div>
                                        <div className="w-24">
                                            <input
                                                type="number"
                                                placeholder="Price"
                                                className="bg-transparent w-full text-sm font-black text-right focus:outline-none"
                                                value={item.unitPrice}
                                                onChange={(e) => updateItem(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                                            />
                                        </div>
                                        <button onClick={() => removeItem(idx)} className="p-1 text-gray-300 hover:text-red-500 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-primary-900 text-white p-6 rounded-[2rem] flex justify-between items-center shadow-xl shadow-primary-900/10">
                                <span className="text-xs font-black uppercase tracking-widest opacity-60">Subtotal</span>
                                <span className="text-2xl font-black">₹{subtotal.toLocaleString()}</span>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                            <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                <Calculator size={20} className="text-primary-600" />
                                Payment Summary
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Discount (₹)</label>
                                        <input
                                            type="number"
                                            className="input h-11 w-full font-bold"
                                            value={discountAmount}
                                            onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Paid Now (₹)</label>
                                        <input
                                            type="number"
                                            className="input h-11 w-full font-bold"
                                            value={paidAmount}
                                            onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Payment Method</label>
                                        <select
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="input h-11 w-full font-bold"
                                        >
                                            <option value="CASH">CASH</option>
                                            <option value="UPI">UPI / GPay</option>
                                            <option value="CARD">CARD</option>
                                            <option value="BANK">BANK TRANSFER</option>
                                        </select>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Final Total</p>
                                        <p className="text-2xl font-black text-primary-600">₹{totalAmount.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Notes (Optional)</label>
                                <textarea
                                    className="input w-full p-4 h-24 font-medium resize-none"
                                    placeholder="Add billing notes..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-gray-50 flex gap-4 shrink-0 bg-gray-50/30">
                    <button
                        onClick={() => setStep(step - 1)}
                        disabled={step === 1}
                        className="btn-secondary flex-1 py-4 h-auto rounded-3xl disabled:opacity-30"
                    >
                        <ChevronLeft size={20} /> Back
                    </button>
                    {step < 3 ? (
                        <button
                            onClick={() => setStep(step + 1)}
                            className="btn-primary flex-1 py-4 h-auto rounded-3xl"
                        >
                            Continue <ChevronRight size={20} />
                        </button>
                    ) : (
                        <button
                            onClick={handleCreate}
                            disabled={createInvoiceMutation.isPending}
                            className="btn-primary flex-[2] py-4 h-auto rounded-3xl"
                        >
                            {createInvoiceMutation.isPending ? 'Generating...' : 'Generate Invoice'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreateInvoiceModal;
