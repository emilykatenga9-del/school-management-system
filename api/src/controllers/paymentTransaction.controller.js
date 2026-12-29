const PaymentModel = require('../models/payment.model.js');
const StudentModel = require('../models/student.model.js');
const TxnModel = require('../models/paymentTransaction.model.js');
const { PROVIDERS } = require('../models/paymentTransaction.model.js');

const payBill = async (req, res, next) => {
    try {
        const { amount, provider, account } = req.body;
        const amt = Number(amount);
        if (!PROVIDERS.includes(provider)) return res.status(400).json({ success: false, message: 'Chagua njia sahihi ya malipo' });
        if (!account || String(account).trim().length < 9) return res.status(400).json({ success: false, message: 'Weka namba sahihi ya simu au akaunti' });
        if (!amt || amt <= 0) return res.status(400).json({ success: false, message: 'Weka kiasi sahihi' });
        const payment = await PaymentModel.findById(req.params.id);
        if (!payment || !payment.isActive) return res.status(404).json({ success: false, message: 'Bili haikupatikana' });
        if (req.studentProfile && payment.student.toString() !== req.studentProfile._id.toString())
            return res.status(403).json({ success: false, message: 'Bili hii si yako' });
        if (req.guardianProfile) {
            const student = await StudentModel.findOne({ _id: payment.student, guardian: req.guardianProfile._id });
            if (!student) return res.status(403).json({ success: false, message: 'Bili hii si ya mtoto wako' });
        }
        const balance = Math.max(payment.amount - payment.amountPaid, 0);
        if (balance <= 0) return res.status(400).json({ success: false, message: 'Bili hii imeshalipwa yote' });
        if (amt > balance) return res.status(400).json({ success: false, message: 'Kiasi kimezidi deni lililobaki: TZS ' + balance.toLocaleString() });
        const d = new Date();
        const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
        const receiptNo = 'RCT-' + stamp + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        const txn = await TxnModel.create({
            payment: payment._id, student: payment.student, payer: req.user._id,
            payerRole: req.user.role, payerName: (req.user.firstName + ' ' + req.user.lastName).trim(),
            amount: amt, currency: payment.currency, provider, account: String(account).trim(),
            receiptNo, reference: provider.toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase(),
        });
        payment.amountPaid += amt;
        payment.method = ['nmb', 'crdb'].includes(provider) ? 'bank_transfer' : 'mobile_money';
        payment.transactionId = txn.reference;
        await payment.save();
        return res.status(201).json({ success: true, message: 'Malipo yamepokelewa', data: { transaction: txn, payment } });
    } catch (e) { next(e); }
};

const getTransactions = async (req, res, next) => {
    try {
        const filter = {};
        if (req.studentProfile) filter.student = req.studentProfile._id;
        else if (req.guardianProfile) {
            const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('_id');
            filter.student = { $in: students.map((s) => s._id) };
        } else if (req.query.student) filter.student = req.query.student;
        if (req.query.provider) filter.provider = req.query.provider;
        const data = await TxnModel.find(filter)
            .populate({ path: 'student', populate: [{ path: 'user', select: 'firstName lastName' }, { path: 'class', select: 'className' }] })
            .populate('payment', 'title purpose term academicYear amount amountPaid status')
            .sort({ createdAt: -1 }).limit(200);
        const total = data.reduce((s, t) => s + t.amount, 0);
        return res.status(200).json({ success: true, count: data.length, total, data });
    } catch (e) { next(e); }
};
module.exports = { payBill, getTransactions };
