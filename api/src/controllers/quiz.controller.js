const QuizModel = require('../models/quiz.model.js');

const populateQuiz = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } });

const addQuiz = async (req, res) => {
    try {
        const { quizName, quizDescription, quizQuestions, quizScore, quizStatus, course, classId, teacher, dueDate } = req.body;
        if (!quizName || !classId || !teacher) {
            return res.status(400).json({ success: false, message: 'quizName, classId and teacher are required' });
        }
        const quiz = await QuizModel.create({
            quizName, quizDescription, quizQuestions: quizQuestions || [], quizScore, quizStatus,
            course: course || null, class: classId, teacher, dueDate: dueDate || null,
            quizCoverImage: req.file ? req.file.path : '',
        });
        const populated = await populateQuiz(QuizModel.findById(quiz._id));
        return res.status(201).json({ success: true, message: 'Quiz created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getQuizzes = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.course) filter.course = req.query.course;
        const quizzes = await populateQuiz(QuizModel.find(filter)).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: quizzes.length, data: quizzes });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getQuizById = async (req, res) => {
    try {
        const quiz = await populateQuiz(QuizModel.findById(req.params.id));
        if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
        return res.status(200).json({ success: true, data: quiz });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateQuiz = async (req, res) => {
    try {
        const { classId, ...rest } = req.body;
        const updated = await populateQuiz(QuizModel.findByIdAndUpdate(req.params.id, {
            ...rest, ...(classId ? { class: classId } : {}),
            ...(req.file ? { quizCoverImage: req.file.path } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Quiz not found' });
        return res.status(200).json({ success: true, message: 'Quiz updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteQuiz = async (req, res) => {
    try {
        const deleted = await QuizModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Quiz not found' });
        return res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz };