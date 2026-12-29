const { Schema, model } = require('mongoose');

const PURPOSES = ['tuition', 'exam_fee', 'transport', 'uniform', 'books', 'hostel', 'activity', 'library', 'other'];
const METHODS = ['cash', 'card', 'bank_transfer', 'mobile_money', 'cheque', 'stripe', 'other'];
const STATUSES = ['pending', 'partial', 'paid', 'failed', 'refunded', 'canceled'];

const paymentSchema = new Schema({
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    guardian: { type: Schema.Types.ObjectId, ref: 'Guardian', default: null, index: true },
    class: { type: Schema.Types.ObjectId, ref: 'Class', default: null },
    title: { type: String, required: true, trim: true, maxlength: [200, 'Title cannot exceed 200 characters'] },
    purpose: { type: String, required: true, enum: PURPOSES, default: 'tuition' },
    description: { type: String, trim: true, default: '', maxlength: [500, 'Description cannot exceed 500 characters'] },
    amount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, min: 0, default: 0 },
    currency: { type: String, trim: true, uppercase: true, default: 'TZS' },
    method: { type: String, enum: METHODS, default: 'cash' },
    status: { type: String, enum: STATUSES, default: 'pending', index: true },
    transactionId: { type: String, trim: true, default: '' },
    controlNumber: { type: String, trim: true, default: '', index: true },
    pendingControlNumber: { type: String, trim: true, default: '' },
    controlChangeReason: { type: String, trim: true, default: '' },
    controlChangeStatus: { type: String, enum: ['', 'pending', 'approved', 'rejected'], default: '' },
    controlChangeBy: { type: String, trim: true, default: '' },
    receiptUrl: { type: String, trim: true, default: '' },
    receiptEmailSentAt: { type: Date, default: null },
    term: { type: String, trim: true, default: '' },
    academicYear: { type: String, trim: true, default: '' },
    dueDate: { type: Date, default: null },
    paidDate: { type: Date, default: null },
    notes: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    stripeCustomerId: { type: String, trim: true, default: '' },
    stripeInvoiceId: { type: String, trim: true, default: '', index: true },
    stripeHostedInvoice: { type: String, trim: true, default: '' },
    stripeInvoicePdf: { type: String, trim: true, default: '' },
    stripeCheckoutSessionId: { type: String, trim: true, default: '', index: true },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

paymentSchema.virtual('balance').get(function () {
    return Math.max(this.amount - this.amountPaid, 0);
});

paymentSchema.pre('save', function () {
    if (!['failed', 'refunded', 'canceled'].includes(this.status)) {
        if (this.amountPaid >= this.amount && this.amount > 0) {
            this.status = 'paid';
            if (!this.paidDate) this.paidDate = new Date();
        } else if (this.amountPaid > 0) {
            this.status = 'partial';
        } else {
            this.status = 'pending';
        }
    }
});

paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ student: 1, status: 1 });
paymentSchema.index({ guardian: 1, status: 1 });

const PaymentModel = model('Payment', paymentSchema);
module.exports = PaymentModel;
module.exports.PURPOSES = PURPOSES;
module.exports.METHODS = METHODS;
module.exports.STATUSES = STATUSES;


