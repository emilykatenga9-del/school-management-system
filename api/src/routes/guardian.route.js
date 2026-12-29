const { Router } = require('express');
const { userProtector, requireRole } = require('../middleware/user.middleware.js');
const { handleUserPhotoUpload } = require('../middleware/multer.middleware.js');
const GuardianModel = require('../models/guardian.model.js');
const StudentModel = require('../models/student.model.js');
const ComplaintModel = require('../models/complaint.model.js');
const AssignmentModel = require('../models/assignment.model.js');
const SubmissionModel = require('../models/submission.model.js');
const ResourceModel = require('../models/resources.model.js');
const { getAnnouncements, getAnnouncementById } = require('../controllers/announcement.controller.js');
const { getEvents, getEventById } = require('../controllers/event.controller.js');
const { getPayments } = require('../controllers/payment.controller.js');
const { payBill, getTransactions } = require('../controllers/paymentTransaction.controller.js');
const { getAttendances } = require('../controllers/attendance.controller.js');
const { addComplaint } = require('../controllers/complaint.controller.js');

const router = Router();
router.use(userProtector, requireRole('guardian'));

const attachGuardian = async (req, res, next) => {
    try {
        const guardian = await GuardianModel.findOne({ user: req.user._id });
        if (!guardian) return res.status(404).json({ success: false, message: 'Guardian profile not found' });
        req.guardianProfile = guardian;
        next();
    } catch (error) {
        next(error);
    }
};
router.use(attachGuardian);

router.get('/my-students', async (req, res) => {
    const students = await StudentModel.find({ guardian: req.guardianProfile._id })
        .populate('user', 'firstName lastName email photo')
        .populate('class', 'className classCode')
        .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: students.length, data: students });
});

router.get('/announcements', (req, res, next) => { req.query.targetAudience = 'all,guardians'; next(); }, getAnnouncements);
router.get('/announcements/:id', getAnnouncementById);
router.get('/events', getEvents);
router.get('/events/:id', getEventById);

router.get('/assignments', async (req, res, next) => {
    try {
        const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('class');
        const classIds = [...new Set(students.map((s) => s.class?.toString()).filter(Boolean))];
        const data = await AssignmentModel.find({ class: { $in: classIds } })
            .populate('class', 'className classCode').sort({ dueDate: 1 });
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) { next(error); }
});

router.get('/submissions', async (req, res, next) => {
    try {
        const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('_id');
        const data = await SubmissionModel.find({ student: { $in: students.map((s) => s._id) } })
            .populate('assignment', 'assignmentName dueDate assignmentFileUrl')
            .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName' } })
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) { next(error); }
});

router.get('/resources', async (req, res, next) => {
    try {
        const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('class');
        const classIds = [...new Set(students.map((s) => s.class?.toString()).filter(Boolean))];
        const data = await ResourceModel.find({ $or: [{ class: { $in: classIds } }, { class: null }] })
            .populate('class', 'className classCode').sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) { next(error); }
});

router.get('/payments', async (req, res, next) => {
    try {
        delete req.query.guardian;
        delete req.query.classId;
        if (req.query.student) {
            const student = await StudentModel.findOne({ _id: req.query.student, guardian: req.guardianProfile._id });
            if (!student) return res.status(403).json({ success: false, message: 'Forbidden. This student does not belong to you.' });
        } else {
            const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('_id');
            if (students.length === 0) {
                return res.status(200).json({ success: true, count: 0, summary: { totalAmount: 0, totalPaid: 0, totalBalance: 0 }, data: [] });
            }
            req.query.student = students.map((s) => s._id.toString()).join(',');
        }
        next();
    } catch (error) {
        next(error);
    }
}, getPayments);

router.get('/attendance', async (req, res, next) => {
    try {
        if (req.query.student) {
            const student = await StudentModel.findOne({ _id: req.query.student, guardian: req.guardianProfile._id });
            if (!student) return res.status(403).json({ success: false, message: 'Forbidden. This student does not belong to you.' });
        } else {
            const students = await StudentModel.find({ guardian: req.guardianProfile._id }).select('_id');
            if (students.length === 0) return res.status(200).json({ success: true, count: 0, data: [] });
            req.query.student = students.map((s) => s._id.toString()).join(',');
        }
        next();
    } catch (error) {
        next(error);
    }
}, getAttendances);

router.post('/complaints', handleUserPhotoUpload, (req, res, next) => {
    req.body.reporter = req.guardianProfile._id.toString();
    req.body.reporterModel = 'Guardian';
    next();
}, addComplaint);

router.get('/complaints', async (req, res) => {
    const complaints = await ComplaintModel.find({ reporter: req.guardianProfile._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: complaints.length, data: complaints });
});

router.post('/payments/:id/pay', payBill);
router.get('/transactions', getTransactions);
module.exports = router;



