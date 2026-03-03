import { Response } from 'express';
import { Invoice, InvoiceItem, Patient, Staff, Appointment, InvoicePayment } from '../models/index.js';
import { getClinicFilter } from '../utils/tenant.js';
import { AuthRequest } from '../types.js';
import { sendSuccess } from '../utils/response.js';
import { Op, fn, col } from 'sequelize';
import { AppError, ErrorCode } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import dayjs from 'dayjs';

export const createInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
        patientId,
        doctorId,
        appointmentId,
        items,
        discountAmount = 0,
        taxAmount = 0,
        paidAmount = 0,
        paymentMethod = 'CASH',
        billingName,
        billingPhone,
        notes
    } = req.body;

    const clinicId = req.user?.clinicId;
    if (!clinicId) throw new AppError('Clinic ID missing', 400, ErrorCode.BAD_REQUEST);

    // 1. Calculate totals
    let subtotal = 0;
    const processedItems = items.map((item: any) => {
        const itemSubtotal = item.quantity * item.unitPrice;
        subtotal += itemSubtotal;
        return {
            ...item,
            subtotal: itemSubtotal
        };
    });

    const totalAmount = Number(subtotal) - Number(discountAmount) + Number(taxAmount);

    // 2. Determine status
    let status: 'PAID' | 'PARTIAL' | 'PENDING' = 'PENDING';
    if (Number(paidAmount) >= totalAmount) {
        status = 'PAID';
    } else if (Number(paidAmount) > 0) {
        status = 'PARTIAL';
    }

    // 3. Generate Sequential Invoice Number
    const count = await Invoice.count({ where: { clinicId } });
    const invoiceNumber = `INV-${String(count + 1).padStart(5, '0')}`;

    // 4. Create Invoice
    const invoice = await Invoice.create({
        clinicId,
        patientId,
        doctorId,
        appointmentId,
        invoiceNumber,
        totalAmount,
        paidAmount,
        discountAmount,
        taxAmount,
        status,
        paymentMethod,
        billingName,
        billingPhone,
        notes
    });

    // 5. Side-effect: Mark associated appointment as COMPLETED
    if (appointmentId) {
        await Appointment.update(
            { status: 'COMPLETED' },
            { where: { id: appointmentId, clinicId } }
        );
    }

    // 6. Create Items
    await Promise.all(processedItems.map((item: any) =>
        InvoiceItem.create({
            ...item,
            invoiceId: invoice.id
        })
    ));

    const fullInvoice = await Invoice.findByPk(invoice.id, {
        include: [
            { model: InvoiceItem },
            { model: Patient, attributes: ['id', 'name', 'phone'] },
            { model: Staff, attributes: ['name'] }
        ]
    });

    return sendSuccess(res, fullInvoice, 201);
});

export const getInvoices = asyncHandler(async (req: AuthRequest, res: Response) => {
    const clinicFilter = getClinicFilter(req);
    const {
        page = 1,
        limit = 10,
        status,
        dateFrom,
        dateTo,
        doctorId,
        patientId
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    const where: any = { ...clinicFilter };

    if (status) where.status = status;
    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;

    if (dateFrom || dateTo) {
        where.createdAt = {};
        if (dateFrom) where.createdAt[Op.gte] = dayjs(dateFrom as string).startOf('day').toDate();
        if (dateTo) where.createdAt[Op.lte] = dayjs(dateTo as string).endOf('day').toDate();
    }

    const { count, rows: invoices } = await Invoice.findAndCountAll({
        where,
        limit: limitNum,
        offset,
        order: [['createdAt', 'DESC']],
        include: [
            { model: Patient, attributes: ['id', 'name'] },
            { model: Staff, attributes: ['name'] }
        ]
    });

    return sendSuccess(res, {
        invoices,
        pagination: {
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            limit: limitNum
        }
    });
});

export const getInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const clinicFilter = getClinicFilter(req);

    const invoice = await Invoice.findOne({
        where: { id, ...clinicFilter },
        include: [
            { model: InvoiceItem },
            { model: Patient },
            { model: Staff },
            { model: Appointment },
            { model: InvoicePayment }
        ]
    });

    if (!invoice) throw new AppError('Invoice not found', 404, ErrorCode.NOT_FOUND);

    return sendSuccess(res, invoice);
});

export const updatePayment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { amount, paymentMethod, reference, notes } = req.body;
    const clinicId = req.user?.clinicId;
    const userRole = req.user?.role;

    // 1. Validate role (Admin or Receptionist only)
    if (userRole !== 'CLINIC_ADMIN' && userRole !== 'RECEPTIONIST') {
        throw new AppError('Only administrators and receptionists can record payments', 403, ErrorCode.FORBIDDEN);
    }

    const clinicFilter = getClinicFilter(req);

    const invoice = await Invoice.findOne({ where: { id, ...clinicFilter } });
    if (!invoice) throw new AppError('Invoice not found', 404, ErrorCode.NOT_FOUND);

    // 2. Validate overpayment
    const paymentAmount = Number(amount);
    if (paymentAmount <= 0) throw new AppError('Payment amount must be greater than zero', 400, ErrorCode.BAD_REQUEST);

    const remainingBalance = Number(invoice.totalAmount) - Number(invoice.paidAmount);
    if (paymentAmount > remainingBalance) {
        throw new AppError(`Payment exceeds balance. Remaining balance: ₹${remainingBalance}`, 400, ErrorCode.BAD_REQUEST);
    }

    // 3. Insert into InvoicePayments table
    await InvoicePayment.create({
        invoiceId: invoice.id,
        clinicId: clinicId as string,
        amount: paymentAmount,
        paymentMethod: paymentMethod || invoice.paymentMethod,
        reference,
        notes
    });

    // 4. Update Invoice
    const newPaidAmount = Number(invoice.paidAmount) + paymentAmount;
    let status: 'PAID' | 'PARTIAL' | 'PENDING' = 'PENDING';
    if (newPaidAmount >= Number(invoice.totalAmount)) {
        status = 'PAID';
    } else if (newPaidAmount > 0) {
        status = 'PARTIAL';
    }

    await invoice.update({
        paidAmount: newPaidAmount,
        status,
        paymentMethod: paymentMethod || invoice.paymentMethod
    });

    return sendSuccess(res, invoice);
});

export const getBillingStats = asyncHandler(async (req: AuthRequest, res: Response) => {
    const clinicFilter = getClinicFilter(req);
    const today = dayjs().startOf('day');
    const weekStart = dayjs().startOf('week');
    const monthStart = dayjs().startOf('month');

    // Helper to get sum for a period
    const getCollection = async (startDate: dayjs.Dayjs) => {
        const result = await Invoice.sum('paidAmount', {
            where: {
                ...clinicFilter,
                createdAt: { [Op.gte]: startDate.toDate() }
            }
        });
        return result || 0;
    };

    const todayCollection = await getCollection(today);
    const weekCollection = await getCollection(weekStart);
    const monthCollection = await getCollection(monthStart);

    const pendingResult = await Invoice.findAll({
        attributes: [
            [fn('SUM', col('totalAmount')), 'total'],
            [fn('SUM', col('paidAmount')), 'paid']
        ],
        where: {
            ...clinicFilter,
            status: { [Op.ne]: 'PAID' }
        },
        raw: true
    }) as any;

    const totalInvoicesMonth = await Invoice.count({
        where: {
            ...clinicFilter,
            createdAt: { [Op.gte]: monthStart.toDate() }
        }
    });

    const pendingAmount = (Number(pendingResult[0]?.total || 0)) - (Number(pendingResult[0]?.paid || 0));

    return sendSuccess(res, {
        todayCollection,
        weekCollection,
        monthCollection,
        pendingAmount,
        totalInvoicesThisMonth: totalInvoicesMonth
    });
});

export const voidInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const clinicId = req.user?.clinicId;
    const userRole = req.user?.role;

    // 1. Validate role (Admin or Receptionist only)
    if (userRole !== 'CLINIC_ADMIN' && userRole !== 'RECEPTIONIST') {
        throw new AppError('Only administrators and receptionists can void invoices', 403, ErrorCode.FORBIDDEN);
    }

    const invoice = await Invoice.findOne({
        where: { id, clinicId }
    });

    if (!invoice) {
        throw new AppError('Invoice not found', 404, ErrorCode.NOT_FOUND);
    }

    if (invoice.status === 'VOIDED') {
        throw new AppError('Invoice is already voided', 400, ErrorCode.BAD_REQUEST);
    }

    // VOID the invoice
    await invoice.update({
        status: 'VOIDED'
    });

    return sendSuccess(res, invoice);
});
