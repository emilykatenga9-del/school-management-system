const { Schema, model } = require('mongoose');

const classSchema = new Schema(
    {
        className: { type: String, required: true, trim: true, unique: true, maxlength: [50, 'Class name must be less than 50 characters'] },
        classCode: { type: String, required: true, trim: true, unique: true, uppercase: true, maxlength: [10, 'Class code must be less than 10 characters'] },
        description: { type: String, trim: true, maxlength: [200, 'Description must be less than 200 characters'] },
        grade: { type: Number, default: null },
        academicYear: { type: String, trim: true, default: null, maxlength: [9, 'Academic year must be less than 9 characters'] },
        students: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
        teachers: [{ type: Schema.Types.ObjectId, ref: 'Teacher' }],
        coverImage: { type: String, trim: true, default: null },
        courses: [{ type: Schema.Types.ObjectId, ref: 'Course' }],
        isActive: { type: Boolean, default: true },
        announcements: [{ type: Schema.Types.ObjectId, ref: 'Announcement' }],
        assignments: [{ type: Schema.Types.ObjectId, ref: 'Assignment' }],
        events: [{ type: Schema.Types.ObjectId, ref: 'Event' }],
        resources: [{ type: Schema.Types.ObjectId, ref: 'Resource' }],
        notifications: [{ type: Schema.Types.ObjectId, ref: 'Notification' }],
        exams: [{ type: Schema.Types.ObjectId, ref: 'Exam' }],
        quizzes: [{ type: Schema.Types.ObjectId, ref: 'Quiz' }],
        complaints: [{ type: Schema.Types.ObjectId, ref: 'Complaint' }],
    },
    { timestamps: true }
);

const ClassModel = model('Class', classSchema);
module.exports = ClassModel;