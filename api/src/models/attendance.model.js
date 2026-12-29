const { Schema, model } = require('mongoose');

const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'excused'];

const attendanceSchema = new Schema({
    lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', default: null },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    class: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    status: { type: String, enum: ATTENDANCE_STATUSES, required: true },
    note: { type: String, trim: true, default: '', maxlength: [200, 'Note must be less than 200 characters'] },
    markedBy: { type: Schema.Types.ObjectId, default: null },
    markedAt: { type: Date, default: Date.now },
    date: { type: Date, required: true },
}, { timestamps: true });

attendanceSchema.index({ student: 1, date: -1 });
attendanceSchema.index({ class: 1, date: -1 });
attendanceSchema.index({ teacher: 1, date: -1 });

const AttendanceModel = model('Attendance', attendanceSchema);
module.exports = AttendanceModel;
module.exports.ATTENDANCE_STATUSES = ATTENDANCE_STATUSES;