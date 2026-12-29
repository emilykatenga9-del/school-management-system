const { Schema, model } = require('mongoose');

const complaintSchema = new Schema({
    title: { type: String, required: true, trim: true, maxlength: [100, 'Title must be less than 100 characters'] },
    description: { type: String, required: true, trim: true, maxlength: [500, 'Description must be less than 500 characters'] },
    category: {
        type: String, required: true,
        enum: ['Academic', 'Discipline', 'Facilities', 'Hostel', 'Transport', 'Finance', 'Staff', 'IT', 'Health', 'Other'],
    },
    severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
    reporter: { type: Schema.Types.ObjectId, refPath: 'reporterModel', required: true },
    reporterModel: { type: String, required: true, enum: ['Student', 'Teacher', 'Guardian'] },
    reportedParty: { type: Schema.Types.ObjectId, refPath: 'reportedPartyModel', default: null },
    reportedPartyModel: { type: String, enum: ['Student', 'Teacher', 'Guardian'], default: null },
    photoEvidence: [{ type: String, trim: true }],
    dateFiled: { type: Date, default: Date.now },
    resolutionNotes: { type: String, trim: true, default: '' },
    resolutionDate: { type: Date, default: null },
}, { timestamps: true });

const ComplaintModel = model('Complaint', complaintSchema);
module.exports = ComplaintModel;