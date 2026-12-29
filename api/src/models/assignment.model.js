const { Schema, model } = require('mongoose');

const assignmentSchema = new Schema({
    assignmentName: { type: String, required: true, trim: true, maxlength: [100, 'Assignment name must be less than 100 characters'] },
    assignmentDescription: { type: String, trim: true, default: '', maxlength: [500, 'Assignment description must be less than 500 characters'] },
    assignmentType: { type: String, enum: ['Assignment', 'Quiz', 'Exam', 'Other'], default: 'Assignment' },
    assignmentScore: { type: Number, min: 0, max: 100, default: 0 },
    assignmentStatus: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    assignmentCoverImage: { type: String, default: '', maxlength: [500, 'Assignment cover image URL must be less than 500 characters'] },
    assignmentFileUrl: { type: String, default: '' },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    class: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    dueDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const AssignmentModel = model('Assignment', assignmentSchema);
module.exports = AssignmentModel;
