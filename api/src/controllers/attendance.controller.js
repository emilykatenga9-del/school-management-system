const AttendanceModel = require('../models/attendance.model.js');

const populateAttendance = (query) => query
    .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate('lesson', 'title subject scheduledAt');

const addAttendance = async (req, res) => {
    try {
        const { lesson, student, classId, status, note, date } = req.body;
        const teacher = req.body.teacher || req.teacher?._id;
        if (!student || !classId || !teacher || !status || !date) {
            return res.status(400).json({ success: false, message: 'student, classId, teacher, status and date are required' });
        }
        const attendance = await AttendanceModel.create({
            lesson: lesson || null, student, class: classId, teacher, status, note, date,
            markedBy: req.admin?._id || req.admin?.id || null,
        });
        const populated = await populateAttendance(AttendanceModel.findById(attendance._id));
        return res.status(201).json({ success: true, message: 'Attendance marked successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const addBulkAttendance = async (req, res) => {
    try {
        const { classId, lesson, date, records } = req.body;
        const teacher = req.body.teacher || req.teacher?._id;
        if (!classId || !teacher || !date || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ success: false, message: 'classId, teacher, date and records array are required' });
        }
        const ops = records.map((r) => ({
            updateOne: {
                filter: { student: r.student, class: classId, date: new Date(date), lesson: lesson || null },
                update: {
                    $set: {
                        status: r.status, note: r.note || '', teacher,
                        markedBy: req.admin?._id || req.admin?.id || null, markedAt: new Date(),
                    },
                },
                upsert: true,
            },
        }));
        const result = await AttendanceModel.bulkWrite(ops);
        return res.status(201).json({
            success: true, message: 'Attendance marked successfully',
            data: { created: result.upsertedCount, updated: result.modifiedCount },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAttendances = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.query.student) filter.student = req.query.student.includes(',') ? { $in: req.query.student.split(',') } : req.query.student;
        if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.lesson) filter.lesson = req.query.lesson;
        if (req.query.date) filter.date = new Date(req.query.date);
        if (req.query.status) filter.status = req.query.status;
        const attendances = await populateAttendance(AttendanceModel.find(filter)).sort({ date: -1 });
        return res.status(200).json({ success: true, count: attendances.length, data: attendances });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAttendanceById = async (req, res) => {
    try {
        const attendance = await populateAttendance(AttendanceModel.findById(req.params.id));
        if (!attendance) return res.status(404).json({ success: false, message: 'Attendance not found' });
        return res.status(200).json({ success: true, data: attendance });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateAttendance = async (req, res) => {
    try {
        const { classId, ...rest } = req.body;
        const updated = await populateAttendance(AttendanceModel.findByIdAndUpdate(req.params.id, {
            ...rest, ...(classId ? { class: classId } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Attendance not found' });
        return res.status(200).json({ success: true, message: 'Attendance updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteAttendance = async (req, res) => {
    try {
        const deleted = await AttendanceModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Attendance not found' });
        return res.status(200).json({ success: true, message: 'Attendance deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addAttendance, addBulkAttendance, getAttendances, getAttendanceById, updateAttendance, deleteAttendance };
