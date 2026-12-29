const PaymentModel = require('../models/payment.model.js');
const StudentModel = require('../models/student.model.js');

const populatePayment = (query) => query
    .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate({ path: 'guardian', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate('class', 'className classCode');

const addPayment = async (req, res) => {
    try {
        const { student, guardian, classId, title, purpose, description, amount, amountPaid, currency, method, transactionId, term, academicYear, dueDate, notes, controlNumber } = req.body;
        if (!student || !title || amount === undefined) {
            return res.status(400).json({ success: false, message: 'student, title and amount are required' });
        }
        const profile = await StudentModel.findById(student); if (!profile) return res.status(404).json({ success:false, message:'Mwanafunzi hajapatikana' }); if (!profile.controlNumber) { await profile.save(); } const cn = profile.controlNumber;
        const payment = await PaymentModel.create({
            student, guardian: guardian || null, class: classId || null, title, purpose,
            description, amount, amountPaid: amountPaid || 0, currency, method,
            transactionId, term, academicYear, controlNumber: cn, dueDate: dueDate || null, notes,
            receiptUrl: req.file ? req.file.path : '',
        });
        const populated = await populatePayment(PaymentModel.findById(payment._id));
        return res.status(201).json({ success: true, message: 'Payment created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getPayments = async (req, res) => {
    try {
        const filter = {};
        if (req.query.student) filter.student = { $in: req.query.student.split(',') };
        if (req.query.guardian) filter.guardian = req.query.guardian;
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.status) filter.status = req.query.status;
        if (req.query.purpose) filter.purpose = req.query.purpose;
        if (req.query.term) filter.term = req.query.term;
        if (req.query.academicYear) filter.academicYear = req.query.academicYear;
        const payments = await populatePayment(PaymentModel.find(filter)).sort({ createdAt: -1 });
        const summary = payments.reduce((acc, p) => {
            acc.totalAmount += p.amount;
            acc.totalPaid += p.amountPaid;
            acc.totalBalance += p.balance;
            return acc;
        }, { totalAmount: 0, totalPaid: 0, totalBalance: 0 });
        return res.status(200).json({ success: true, count: payments.length, summary, data: payments });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getPaymentById = async (req, res) => {
    try {
        const payment = await populatePayment(PaymentModel.findById(req.params.id));
        if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
        return res.status(200).json({ success: true, data: payment });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const recordPayment = async (req, res) => {
    try {
        const { amountPaid, method, transactionId } = req.body;
        if (amountPaid === undefined || amountPaid <= 0) {
            return res.status(400).json({ success: false, message: 'amountPaid must be greater than 0' });
        }
        const payment = await PaymentModel.findById(req.params.id);
        if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
        payment.amountPaid += Number(amountPaid);
        if (method) payment.method = method;
        if (transactionId) payment.transactionId = transactionId;
        if (req.file) payment.receiptUrl = req.file.path;
        await payment.save();
        const populated = await populatePayment(PaymentModel.findById(payment._id));
        return res.status(200).json({ success: true, message: 'Payment recorded successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updatePayment = async (req, res) => {
    try {
        const payment = await PaymentModel.findById(req.params.id);
        if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
        const { classId, ...rest } = req.body;
        Object.assign(payment, rest);
        if (classId) payment.class = classId;
        if (req.file) payment.receiptUrl = req.file.path;
        await payment.save();
        const populated = await populatePayment(PaymentModel.findById(payment._id));
        return res.status(200).json({ success: true, message: 'Payment updated successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deletePayment = async (req, res) => {
    try {
        const deleted = await PaymentModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Payment not found' });
        return res.status(200).json({ success: true, message: 'Payment deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const requestControlChange = async (req, res) => {
  try {
    const { controlNumber, reason } = req.body;
    if (!controlNumber || !reason) return res.status(400).json({ success:false, message:'Weka control number mpya na sababu' });
    const clash = await PaymentModel.findOne({ controlNumber: controlNumber.trim(), _id:{ $ne:req.params.id } });
    if (clash) return res.status(409).json({ success:false, message:'Control number hii tayari inatumika' });
    const p = await PaymentModel.findByIdAndUpdate(req.params.id,
      { pendingControlNumber: controlNumber.trim(), controlChangeReason: reason, controlChangeStatus:'pending',
        controlChangeBy: (req.user?.firstName||'') + ' ' + (req.user?.lastName||'') }, { new:true });
    if (!p) return res.status(404).json({ success:false, message:'Bili haijapatikana' });
    return res.json({ success:true, message:'Ombi limetumwa kwa Mkuu', data:p });
  } catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
const reviewControlChange = async (req, res) => {
  try {
    const p = await PaymentModel.findById(req.params.id);
    if (!p || p.controlChangeStatus !== 'pending') return res.status(400).json({ success:false, message:'Hakuna ombi linalosubiri' });
    if (req.body.approve) { p.controlNumber = p.pendingControlNumber; p.controlChangeStatus = 'approved'; }
    else p.controlChangeStatus = 'rejected';
    p.pendingControlNumber = ''; await p.save();
    return res.json({ success:true, message: req.body.approve ? 'Imepitishwa, control number imebadilika' : 'Ombi limekataliwa', data:p });
  } catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
module.exports = { requestControlChange, reviewControlChange, addPayment, getPayments, getPaymentById, recordPayment, updatePayment, deletePayment };



