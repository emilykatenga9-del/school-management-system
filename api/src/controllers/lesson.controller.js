const LessonModel = require('../models/lesson.model.js');

const populateLesson = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } });

const addLesson = async (req, res) => {
    try {
        const { title, subject, course, classId, teacher, scheduledAt, durationMinutes, materials, notes, teacherNotes } = req.body;
        if (!title || !subject || !classId || !teacher || !scheduledAt || !durationMinutes) {
            return res.status(400).json({ success: false, message: 'title, subject, classId, teacher, scheduledAt and durationMinutes are required' });
        }
        const lesson = await LessonModel.create({
            title, subject, course: course || null, class: classId, teacher,
            scheduledAt, durationMinutes, materials: materials || [], notes, teacherNotes,
        });
        const populated = await populateLesson(LessonModel.findById(lesson._id));
        return res.status(201).json({ success: true, message: 'Lesson created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getLessons = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.course) filter.course = req.query.course;
        if (req.query.reportStatus) filter.reportStatus = req.query.reportStatus;
        if (req.query.date) {
            const start = new Date(req.query.date + 'T00:00:00');
            const end = new Date(start); end.setDate(end.getDate() + 1);
            filter.scheduledAt = { $gte: start, $lt: end };
        }
        const lessons = await populateLesson(LessonModel.find(filter)).sort({ scheduledAt: -1 });
        return res.status(200).json({ success: true, count: lessons.length, data: lessons });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getLessonById = async (req, res) => {
    try {
        const lesson = await populateLesson(LessonModel.findById(req.params.id));
        if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
        return res.status(200).json({ success: true, data: lesson });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateLesson = async (req, res) => {
    try {
        const { title, subject, course, classId, teacher, scheduledAt, durationMinutes, materials, notes, teacherNotes, isActive } = req.body;
        const updated = await populateLesson(LessonModel.findByIdAndUpdate(req.params.id, {
            title, subject, course, class: classId, teacher, scheduledAt, durationMinutes, materials, notes, teacherNotes, isActive,
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Lesson not found' });
        return res.status(200).json({ success: true, message: 'Lesson updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteLesson = async (req, res) => {
    try {
        const deleted = await LessonModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Lesson not found' });
        return res.status(200).json({ success: true, message: 'Lesson deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const reviewLesson = (reportStatus) => async (req, res) => {
    try {
        const lesson = await LessonModel.findByIdAndUpdate(req.params.id, {
            reportStatus,
            reviewNote: req.body?.reviewNote || '',
            reviewedBy: req.admin?._id || req.admin?.id || req.user?._id || null,
            reviewedAt: new Date(),
        }, { new: true, runValidators: true });
        if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
        const populated = await populateLesson(LessonModel.findById(lesson._id));
        return res.status(200).json({ success: true, message: reportStatus === 'approved' ? 'Ripoti imekubaliwa' : 'Ripoti imerudishwa kwa mwalimu', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
const approveLesson = reviewLesson('approved');
const returnLesson = reviewLesson('returned');

module.exports = { addLesson, getLessons, getLessonById, updateLesson, deleteLesson, approveLesson, returnLesson };