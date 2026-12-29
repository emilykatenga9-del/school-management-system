const HomeworkModel = require('../models/homework.model.js');

const populateHomework = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } });

const addHomework = async (req, res) => {
    try {
        const { title, subject, course, classId, teacher, dueDate, instructions, materials } = req.body;
        if (!title || !subject || !classId || !teacher || !dueDate) {
            return res.status(400).json({ success: false, message: 'title, subject, classId, teacher and dueDate are required' });
        }
        const homework = await HomeworkModel.create({
            title, subject, course: course || null, class: classId, teacher, dueDate,
            instructions, materials: materials || [],
        });
        const populated = await populateHomework(HomeworkModel.findById(homework._id));
        return res.status(201).json({ success: true, message: 'Homework created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getHomeworks = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.course) filter.course = req.query.course;
        const homeworks = await populateHomework(HomeworkModel.find(filter)).sort({ dueDate: 1 });
        return res.status(200).json({ success: true, count: homeworks.length, data: homeworks });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getHomeworkById = async (req, res) => {
    try {
        const homework = await populateHomework(HomeworkModel.findById(req.params.id));
        if (!homework) return res.status(404).json({ success: false, message: 'Homework not found' });
        return res.status(200).json({ success: true, data: homework });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateHomework = async (req, res) => {
    try {
        const { classId, ...rest } = req.body;
        const updated = await populateHomework(HomeworkModel.findByIdAndUpdate(req.params.id, {
            ...rest, ...(classId ? { class: classId } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Homework not found' });
        return res.status(200).json({ success: true, message: 'Homework updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteHomework = async (req, res) => {
    try {
        const deleted = await HomeworkModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Homework not found' });
        return res.status(200).json({ success: true, message: 'Homework deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addHomework, getHomeworks, getHomeworkById, updateHomework, deleteHomework };