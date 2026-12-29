const AssignmentModel = require('../models/assignment.model.js');

const populateAssignment = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } });

const addAssignment = async (req, res) => {
    try {
        const { assignmentName, assignmentDescription, assignmentType, assignmentScore, course, classId, dueDate } = req.body;
        const teacher = req.teacherProfile?._id || req.body.teacher;
        if (!assignmentName || !classId || !teacher || !dueDate) {
            return res.status(400).json({ success: false, message: 'assignmentName, classId, teacher and dueDate are required' });
        }
        const assignment = await AssignmentModel.create({
            assignmentName, assignmentDescription, assignmentType, assignmentScore,
            course: course || null, class: classId, teacher, dueDate,
            assignmentFileUrl: req.file ? '/uploads/' + req.file.filename : '',
        });
        const populated = await populateAssignment(AssignmentModel.findById(assignment._id));
        return res.status(201).json({ success: true, message: 'Assignment created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAssignments = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.course) filter.course = req.query.course;
        const assignments = await populateAssignment(AssignmentModel.find(filter)).sort({ dueDate: 1 });
        return res.status(200).json({ success: true, count: assignments.length, data: assignments });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAssignmentById = async (req, res) => {
    try {
        const assignment = await populateAssignment(AssignmentModel.findById(req.params.id));
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
        return res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateAssignment = async (req, res) => {
    try {
        const { assignmentName, assignmentDescription, assignmentType, assignmentScore, assignmentStatus, course, classId, teacher, dueDate, isActive } = req.body;
        const updated = await populateAssignment(AssignmentModel.findByIdAndUpdate(req.params.id, {
            assignmentName, assignmentDescription, assignmentType, assignmentScore, assignmentStatus,
            course, class: classId, teacher, dueDate, isActive,
            ...(req.file ? { assignmentFileUrl: '/uploads/' + req.file.filename } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Assignment not found' });
        return res.status(200).json({ success: true, message: 'Assignment updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteAssignment = async (req, res) => {
    try {
        const deleted = await AssignmentModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Assignment not found' });
        return res.status(200).json({ success: true, message: 'Assignment deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addAssignment, getAssignments, getAssignmentById, updateAssignment, deleteAssignment };


