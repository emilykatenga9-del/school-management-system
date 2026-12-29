const { Router } = require('express');
const { userProtector, requireRole } = require('../middleware/user.middleware.js');
const { handleUserPhotoUpload, handlePdfUpload } = require('../middleware/multer.middleware.js');
const TeacherModel = require('../models/teacher.model.js');
const StudentModel = require('../models/student.model.js');
const ClassModel = require('../models/class.model.js');
const LessonModel = require('../models/lesson.model.js');
const AssignmentModel = require('../models/assignment.model.js');
const SubmissionModel = require('../models/submission.model.js');
const ExamModel = require('../models/exam.model.js');
const QuizModel = require('../models/quiz.model.js');
const HomeworkModel = require('../models/homework.model.js');
const AttendanceModel = require('../models/attendance.model.js');
const { getAnnouncements, getAnnouncementById } = require('../controllers/announcement.controller.js');
const { getEvents, getEventById } = require('../controllers/event.controller.js');
const { addResource, getResources, getResourceById } = require('../controllers/resource.controller.js');
const { addLesson, getLessons, getLessonById, updateLesson, deleteLesson } = require('../controllers/lesson.controller.js');
const { addAssignment, getAssignments, getAssignmentById, updateAssignment, deleteAssignment } = require('../controllers/assignment.controller.js');
const { addExam, getExams, getExamById, updateExam, deleteExam, updateResults, uploadExamFile, submitPaper } = require('../controllers/exam.controller.js');
const { addQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz } = require('../controllers/quiz.controller.js');
const { addHomework, getHomeworks, getHomeworkById, updateHomework, deleteHomework } = require('../controllers/homework.controller.js');
const { addAttendance, addBulkAttendance, getAttendances, getAttendanceById, updateAttendance, deleteAttendance } = require('../controllers/attendance.controller.js');

const router = Router();
router.use(userProtector, requireRole('teacher'));

const attachTeacher = async (req, res, next) => {
    try {
        const teacher = await TeacherModel.findOne({ user: req.user._id });
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
        req.teacherProfile = teacher;
        req.body = req.body || {};
        req.body.teacher = teacher._id.toString();
        req.query.teacher = teacher._id.toString();
        next();
    } catch (error) {
        next(error);
    }
};
router.use(attachTeacher);

const ownOnly = (Model) => async (req, res, next) => {
    try {
        const doc = await Model.findById(req.params.id).select('teacher');
        if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
        if (!doc.teacher || doc.teacher.toString() !== req.teacherProfile._id.toString()) {
            return res.status(403).json({ success: false, message: 'Forbidden. This does not belong to you.' });
        }
        next();
    } catch (error) {
        next(error);
    }
};

// MY CLASSES AND STUDENTS
router.get('/my-classes', async (req, res) => {
    const classes = await ClassModel.find({ $or: [{ teachers: req.teacherProfile._id }, { _id: { $in: req.teacherProfile.classes || [] } }] }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: classes.length, data: classes });
});
router.get('/my-students', async (req, res) => {
    const myClassIds = (req.teacherProfile.classes || []).map((c) => c.toString());
    const filter = {};
    if (req.query.classId) {
        if (!myClassIds.includes(req.query.classId)) {
            return res.status(403).json({ success: false, message: 'Forbidden. This class does not belong to you.' });
        }
        filter.class = req.query.classId;
    } else {
        filter.class = { $in: req.teacherProfile.classes };
    }
    const students = await StudentModel.find(filter)
        .populate('user', 'firstName lastName email photo')
        .populate('class', 'className classCode')
        .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: students.length, data: students });
});

// READ ONLY
router.get('/announcements', (req, res, next) => { req.query.targetAudience = 'all,staff,teachers'; next(); }, getAnnouncements);
router.get('/results-data', async (req, res) => { try { const classes = await ClassModel.find({ $or: [{ teachers: req.teacherProfile._id }, { _id: { $in: req.teacherProfile.classes || [] } }] }); const ids = classes.map(c => c._id); const exams = await ExamModel.find({ class: { $in: ids } }).select('title subject examType class teacher totalMarks results resultStatus'); const students = await StudentModel.find({ class: { $in: ids } }).populate('user', 'firstName lastName gender').populate('class', 'className classCode grade'); return res.json({ success: true, data: { classes, exams, students, myTeacherId: req.teacherProfile._id } }); } catch (e) { return res.status(500).json({ success: false, message: e.message }); } });
router.patch('/students/:id/results-info', async (req, res) => { try { const s = await StudentModel.findById(req.params.id); if (!s) return res.status(404).json({ success: false, message: 'Mwanafunzi hajapatikana' }); const mine = (req.teacherProfile.classes || []).map(String); const cls = await ClassModel.findById(s.class); const isMine = mine.includes(String(s.class)) || (cls && (cls.teachers || []).map(String).includes(String(req.teacherProfile._id))); if (!isMine) return res.status(403).json({ success: false, message: 'Si darasa lako' }); s.character = req.body.character; if (req.body.combination !== undefined) s.combination = req.body.combination; await s.save(); return res.json({ success: true, data: s }); } catch (e) { return res.status(500).json({ success: false, message: e.message }); } });

router.get('/announcements/:id', getAnnouncementById);
router.get('/events', getEvents);
router.get('/events/:id', getEventById);
router.post('/resources', handlePdfUpload, addResource);
router.get('/resources', (req,res,next)=>{ req.query.uploadedBy = req.user._id; next(); }, getResources);
router.get('/resources/:id', getResourceById);

// LESSONS
router.post('/lessons', addLesson);
router.get('/lessons', (req,res,next)=>{ req.query.teacher = req.teacher._id; next(); }, getLessons);
router.get('/lessons/:id', ownOnly(LessonModel), getLessonById);
router.patch('/lessons/:id', ownOnly(LessonModel), updateLesson);
router.delete('/lessons/:id', ownOnly(LessonModel), deleteLesson);

// ASSIGNMENTS
router.post('/assignments', handlePdfUpload, attachTeacher, addAssignment);
router.get('/assignments', (req,res,next)=>{ req.query.teacher = req.teacher._id; next(); }, getAssignments);
router.get('/assignments/:id', ownOnly(AssignmentModel), getAssignmentById);
router.patch('/assignments/:id', ownOnly(AssignmentModel), handlePdfUpload, attachTeacher, updateAssignment);
router.delete('/assignments/:id', ownOnly(AssignmentModel), deleteAssignment);

// EXAMS
router.get('/exams', getExams);
router.get('/exams/:id', ownOnly(ExamModel), getExamById);
router.patch('/exams/:id/results', ownOnly(ExamModel), updateResults);
router.post('/exams/:id/paper', ownOnly(ExamModel), handlePdfUpload, uploadExamFile('paperUrl'));
router.post('/exams/:id/marking-scheme', ownOnly(ExamModel), handlePdfUpload, uploadExamFile('markingSchemeUrl'));
router.patch('/exams/:id/submit-paper', ownOnly(ExamModel), submitPaper);

// QUIZZES
router.post('/quizzes', handleUserPhotoUpload, addQuiz);
router.get('/quizzes', getQuizzes);
router.get('/quizzes/:id', ownOnly(QuizModel), getQuizById);
router.patch('/quizzes/:id', ownOnly(QuizModel), handleUserPhotoUpload, updateQuiz);
router.delete('/quizzes/:id', ownOnly(QuizModel), deleteQuiz);

// HOMEWORKS
router.post('/homeworks', addHomework);
router.get('/homeworks', (req,res,next)=>{ req.query.teacher = req.teacher._id; next(); }, getHomeworks);
router.get('/homeworks/:id', ownOnly(HomeworkModel), getHomeworkById);
router.patch('/homeworks/:id', ownOnly(HomeworkModel), updateHomework);
router.delete('/homeworks/:id', ownOnly(HomeworkModel), deleteHomework);

// ATTENDANCE
router.post('/attendance/bulk', addBulkAttendance);
router.post('/attendance', addAttendance);
router.get('/attendance', getAttendances);
router.get('/attendance/:id', ownOnly(AttendanceModel), getAttendanceById);
router.patch('/attendance/:id', ownOnly(AttendanceModel), updateAttendance);
router.delete('/attendance/:id', ownOnly(AttendanceModel), deleteAttendance);


// SUBMISSIONS
router.get('/assignments/:id/submissions', async (req, res) => {
    const assignment = await AssignmentModel.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    if (assignment.teacher.toString() !== req.teacherProfile._id.toString())
        return res.status(403).json({ success: false, message: 'Forbidden' });
    const data = await SubmissionModel.find({ assignment: assignment._id })
        .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName email' } })
        .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: data.length, data });
});
router.patch('/submissions/:id/grade', async (req, res, next) => {
    try {
        const submission = await SubmissionModel.findById(req.params.id).populate('assignment', 'teacher');
        if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });
        if (submission.assignment.teacher.toString() !== req.teacherProfile._id.toString())
            return res.status(403).json({ success: false, message: 'Forbidden' });
        submission.score = req.body.score;
        submission.feedback = req.body.feedback || '';
        submission.status = 'Graded';
        await submission.save();
        return res.status(200).json({ success: true, data: submission });
    } catch (e) { next(e); }
});
module.exports = router;





