const { Schema, model } = require('mongoose');

const studentSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    idType: { type: String, required: true, enum: ['National ID', 'Passport', "Driver's License", 'Other'], default: 'National ID' },
    idPhoto: { type: String, default: '', maxlength: [500, 'ID photo must be less than 500 characters'] },
    identification: {
        front: { type: String, default: '', maxlength: [500, 'ID front must be less than 500 characters'] },
        back: { type: String, default: '', maxlength: [500, 'ID back must be less than 500 characters'] },
    },
    controlNumber: { type: String, unique: true, sparse: true, trim: true },
    pendingControlNumber: { type: String, trim: true, default: '' },
    controlChangeReason: { type: String, trim: true, default: '' },
    controlChangeStatus: { type: String, enum: ['', 'pending', 'approved', 'rejected'], default: '' },
    controlChangeBy: { type: String, trim: true, default: '' },
    class: { type: Schema.Types.ObjectId, ref: 'Class' },
    guardian: { type: Schema.Types.ObjectId, ref: 'Guardian' },
    character: { type: Object, default: {} },
    combination: { type: String, trim: true, default: '' },
    emergencyContact: { type: String, required: true, trim: true, maxlength: [20, 'Emergency Contact must be less than 20 characters'] },
    assignments: [{ type: Schema.Types.ObjectId, ref: 'Assignment' }],
    announcements: [{ type: Schema.Types.ObjectId, ref: 'Announcement' }],
    events: [{ type: Schema.Types.ObjectId, ref: 'Event' }],
    resources: [{ type: Schema.Types.ObjectId, ref: 'Resource' }],
    exams: [{ type: Schema.Types.ObjectId, ref: 'Exam' }],
    quizzes: [{ type: Schema.Types.ObjectId, ref: 'Quiz' }],
}, { timestamps: true });

studentSchema.pre('validate', async function () {
    if (this.controlNumber) return;
    let n = await this.constructor.countDocuments() + 1;
    while (true) {
        const cn = '99' + new Date().getFullYear() + String(n).padStart(6, '0');
        if (!(await this.constructor.exists({ controlNumber: cn }))) { this.controlNumber = cn; break; }
        n++;
    }
});
const StudentModel = model('Student', studentSchema);
module.exports = StudentModel;

