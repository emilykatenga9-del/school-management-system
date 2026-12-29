const { Schema, model } = require('mongoose');
const timetableSchema = new Schema({
  class: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
  teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', default: null },
  subject: { type: String, required: true, trim: true },
  day: { type: Number, required: true, min: 1, max: 6 },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  term: { type: Number, default: 1 },
  academicYear: { type: String, default: '2027' },
  room: { type: String, trim: true, default: '' },
}, { timestamps: true });
timetableSchema.index({ class: 1, day: 1, startTime: 1, term: 1, academicYear: 1 }, { unique: true });
module.exports = model('Timetable', timetableSchema);


