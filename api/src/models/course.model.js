const { Schema, model } = require('mongoose');

const courseSchema = new Schema({
    courseName: { type: String, required: true, trim: true, unique: true, maxlength: [50, 'Course name must be less than 50 characters'] },
    courseCode: { type: String, required: true, trim: true, unique: true, uppercase: true, maxlength: [10, 'Course code must be less than 10 characters'] },
    courseDescription: { type: String, trim: true, maxlength: [200, 'Description must be less than 200 characters'], default: '' },
    courseType: { type: String, required: true, enum: ['Core', 'Elective', 'Optional'], default: 'Core' },
    courseStatus: { type: String, required: true, enum: ['Active', 'Inactive'], default: 'Active' },
    courseTeachers: [{ type: Schema.Types.ObjectId, ref: 'Teacher' }],
    courseStudents: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    courseClasses: [{ type: Schema.Types.ObjectId, ref: 'Class' }],
    courseAssignments: [{ type: Schema.Types.ObjectId, ref: 'Assignment' }],
    courseQuizzes: [{ type: Schema.Types.ObjectId, ref: 'Quiz' }],
    courseExams: [{ type: Schema.Types.ObjectId, ref: 'Exam' }],
}, { timestamps: true });

const CourseModel = model('Course', courseSchema);
module.exports = CourseModel;