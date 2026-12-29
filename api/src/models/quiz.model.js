const { Schema, model } = require('mongoose');

const questionSchema = new Schema({
    questionText: { type: String, required: true, trim: true },
    options: { type: [String], default: [] },
    correctAnswer: { type: String, trim: true, default: '' },
    marks: { type: Number, min: 0, default: 1 },
}, { _id: true });

const quizSchema = new Schema({
    quizName: { type: String, required: true, trim: true, maxlength: [50, 'Quiz name must be less than 50 characters'] },
    quizDescription: { type: String, trim: true, default: '', maxlength: [500, 'Quiz description must be less than 500 characters'] },
    quizQuestions: [questionSchema],
    quizScore: { type: Number, min: 0, max: 100, default: 0 },
    quizStatus: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    quizCoverImage: { type: String, default: '', maxlength: [500, 'Quiz cover image must be less than 500 characters'] },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    class: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    dueDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const QuizModel = model('Quiz', quizSchema);
module.exports = QuizModel;