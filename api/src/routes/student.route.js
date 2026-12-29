const { Router } = require('express');
const { userProtector, requireRole } = require('../middleware/user.middleware.js');
const { handleUserPhotoUpload, handlePdfUpload } = require('../middleware/multer.middleware.js');
const StudentModel = require('../models/student.model.js');
const ComplaintModel = require('../models/complaint.model.js');
const AssignmentModel = require('../models/assignment.model.js');
const SubmissionModel = require('../models/submission.model.js');
const { getAnnouncements, getAnnouncementById } = require('../controllers/announcement.controller.js');
const { getEvents, getEventById } = require('../controllers/event.controller.js');
const { getResources, getResourceById } = require('../controllers/resource.controller.js');
const { getLessons } = require('../controllers/lesson.controller.js');
const { getAssignments } = require('../controllers/assignment.controller.js');
const { getExams } = require('../controllers/exam.controller.js');
const { getQuizzes } = require('../controllers/quiz.controller.js');
const { getHomeworks } = require('../controllers/homework.controller.js');
const { getAttendances } = require('../controllers/attendance.controller.js');
const { getPayments } = require('../controllers/payment.controller.js');
const { payBill, getTransactions } = require('../controllers/paymentTransaction.controller.js');
const { addComplaint } = require('../controllers/complaint.controller.js');

const router = Router();
router.use(userProtector, requireRole('student'));

const attachStudent = async (req, res, next) => {
    try {
        const student = await StudentModel.findOne({ user: req.user._id });
        if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
        req.studentProfile = student;
        req.query.classId = student.class ? student.class.toString() : '';
        req.query.student = student._id.toString();
        next();
    } catch (error) {
        next(error);
    }
};
router.use(attachStudent);

router.get('/announcements', (req, res, next) => { req.query.targetAudience = 'all,students'; next(); }, getAnnouncements);
router.get('/announcements/:id', getAnnouncementById);
router.get('/events', getEvents);
router.get('/events/:id', getEventById);
router.get('/resources', getResources);
router.get('/resources/:id', getResourceById);
router.get('/lessons', getLessons);
router.get('/assignments', getAssignments);
router.get('/exams', getExams);
router.get('/quizzes', getQuizzes);
router.get('/homeworks', getHomeworks);
router.get('/attendance', (req, res, next) => { req.query.student = req.studentProfile._id.toString(); next(); }, getAttendances);
router.get('/control-number', async (req, res) => { if (!req.studentProfile.controlNumber) await req.studentProfile.save(); res.json({ success:true, data:[{ name: ((req.user?.firstName||'') + ' ' + (req.user?.lastName||'')).trim(), controlNumber: req.studentProfile.controlNumber || '' }] }); });
router.get('/payments', (req, res, next) => { req.query.student = req.studentProfile._id.toString(); next(); }, getPayments);
router.post('/payments/:id/pay', payBill);
router.get('/transactions', getTransactions);

router.post('/complaints', handleUserPhotoUpload, (req, res, next) => {
    req.body.reporter = req.studentProfile._id.toString();
    req.body.reporterModel = 'Student';
    next();
}, addComplaint);

router.get('/complaints', async (req, res) => {
    const complaints = await ComplaintModel.find({ reporter: req.studentProfile._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: complaints.length, data: complaints });
});


// SUBMISSIONS
router.post('/assignments/:id/submit', handlePdfUpload, async (req, res, next) => {
    try {
        const assignment = await AssignmentModel.findById(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
        if (!req.studentProfile.class || assignment.class.toString() !== req.studentProfile.class.toString())
            return res.status(403).json({ success: false, message: 'Forbidden. This assignment is not for your class.' });
        const submission = await SubmissionModel.findOneAndUpdate(
            { assignment: assignment._id, student: req.studentProfile._id },
            { answerText: req.body.answerText || '', fileUrl: req.file ? '/uploads/' + req.file.filename : (req.body.fileUrl || ''), status: 'Submitted' },
            { new: true, upsert: true, runValidators: true }
        );
        return res.status(201).json({ success: true, data: submission });
    } catch (e) { next(e); }
});
router.get('/my-submissions', async (req, res) => {
    const data = await SubmissionModel.find({ student: req.studentProfile._id })
        .populate('assignment', 'assignmentName dueDate').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: data.length, data });
});
module.exports = router;







