const { Schema, model } = require('mongoose');
const PROVIDERS = ['nmb', 'crdb', 'mpesa', 'halopesa', 'tigopesa'];
const txnSchema = new Schema({
    payment: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    payer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    payerRole: { type: String, enum: ['student', 'guardian'], required: true },
    payerName: { type: String, trim: true, default: '' },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, trim: true, uppercase: true, default: 'TZS' },
    provider: { type: String, enum: PROVIDERS, required: true },
    account: { type: String, trim: true, required: true },
    receiptNo: { type: String, trim: true, unique: true, index: true },
    reference: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed', index: true },
    paidAt: { type: Date, default: Date.now },
}, { timestamps: true });
const PaymentTransactionModel = model('PaymentTransaction', txnSchema);
module.exports = PaymentTransactionModel;
module.exports.PROVIDERS = PROVIDERS;
