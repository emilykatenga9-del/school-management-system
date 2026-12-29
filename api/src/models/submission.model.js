const { Schema, model } = require('mongoose');
const submissionSchema = new Schema({
    assignment: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    answerText: { type: String, trim: true, default: '', maxlength: [5000, 'Answer too long'] },
    fileUrl: { type: String, trim: true, default: '' },
    score: { type: Number, min: 0, max: 100, default: null },
    feedback: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Submitted', 'Graded'], default: 'Submitted' },
}, { timestamps: true });
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
module.exports = model('Submission', submissionSchema);
