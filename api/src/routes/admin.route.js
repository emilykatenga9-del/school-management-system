const { Router } = require('express');
const { loginAdmin, getMe, changePassword, updateMyPhoto, getAdminDashboard } = require('../controllers/admin/admin.controller.js');
const { forgotPassword, verifyResetCode, resetPassword } = require('../controllers/admin/adminPassword.controller.js');
const { adminProtector } = require('../middleware/admin.middleware.js');
const { handleUserPhotoUpload, handlePdfUpload } = require('../middleware/multer.middleware.js');
const { addAnnouncement, getAnnouncements, getAnnouncementById, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcement.controller.js');
const { addClass, getClasses, getClassByID, upadateClass, deleteClass } = require('../controllers/class.controller.js');
const { reviewStudentControlChange, addStudent, getStudents, getStudentById, updateStudent, deleteStudent } = require('../controllers/student.controller.js');
const { addTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher } = require('../controllers/teacher.controller.js');
const { addGuardian, getGuardians, getGuardianById, updateGuardian, deleteGuardian } = require('../controllers/guardian.controller.js');
const { addCourse, getCourses, getCourseById, updateCourse, deleteCourse } = require('../controllers/course.controller.js');
const { addLesson, getLessons, getLessonById, updateLesson, deleteLesson, approveLesson, returnLesson } = require('../controllers/lesson.controller.js');
const { addAssignment, getAssignments, getAssignmentById, updateAssignment, deleteAssignment } = require('../controllers/assignment.controller.js');
const { addEvent, getEvents, getEventById, updateEvent, deleteEvent } = require('../controllers/event.controller.js');
const { getExams, getExamById, publishResults, returnResults } = require('../controllers/exam.controller.js');
const { addQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz } = require('../controllers/quiz.controller.js');
const { addAttendance, addBulkAttendance, getAttendances, getAttendanceById, updateAttendance, deleteAttendance } = require('../controllers/attendance.controller.js');
const { addHomework, getHomeworks, getHomeworkById, updateHomework, deleteHomework } = require('../controllers/homework.controller.js');
const { addComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint } = require('../controllers/complaint.controller.js');
const { addResource, getResources, getResourceById, updateResource, deleteResource } = require('../controllers/resource.controller.js');
const { getPayments, getPaymentById, reviewControlChange } = require('../controllers/payment.controller.js');
const { getTransactions } = require('../controllers/paymentTransaction.controller.js');
const { addStaff, getStaff } = require('../controllers/staff.controller.js');

const router = Router();

// Public routes
router.post('/login', loginAdmin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-code', verifyResetCode);
router.post('/reset-password', resetPassword);

// Protected - all routes below require a valid admin JWT
router.use(adminProtector);

// Current admin profile
router.get('/me', getMe);
router.patch('/me/password', changePassword);
router.get('/dashboard', getAdminDashboard);
router.patch('/me/photo', handleUserPhotoUpload, updateMyPhoto);

// ANNOUNCEMENTS
router.post('/announcements', addAnnouncement);
router.get('/announcements', getAnnouncements);
router.get('/announcements/:id', getAnnouncementById);
router.patch('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// CLASS ROUTES
router.post('/classes', handleUserPhotoUpload, addClass);
router.get('/classes', getClasses);
router.get('/classes/:id', getClassByID);
router.patch('/classes/:id', handleUserPhotoUpload, upadateClass);
router.delete('/classes/:id', deleteClass);

// STUDENT ROUTES
router.post('/students', handleUserPhotoUpload, addStudent);
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.patch('/students/:id/control-review', reviewStudentControlChange);
router.patch('/students/:id', handleUserPhotoUpload, updateStudent);
router.delete('/students/:id', deleteStudent);

// TEACHER ROUTES
router.post('/teachers', handleUserPhotoUpload, addTeacher);
router.post('/staff', handleUserPhotoUpload, addStaff);
router.get('/staff', getStaff);
router.get('/teachers', getTeachers);
router.get('/teachers/:id', getTeacherById);
router.patch('/teachers/:id', handleUserPhotoUpload, updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

// GUARDIAN ROUTES
router.post('/guardians', handleUserPhotoUpload, addGuardian);
router.get('/guardians', getGuardians);
router.get('/guardians/:id', getGuardianById);
router.patch('/guardians/:id', handleUserPhotoUpload, updateGuardian);
router.delete('/guardians/:id', deleteGuardian);

// COURSE ROUTES
router.post('/courses', addCourse);
router.get('/courses', getCourses);
router.get('/courses/:id', getCourseById);
router.patch('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);

// LESSON ROUTES
router.post('/lessons', addLesson);
router.get('/lessons', getLessons);
router.get('/lessons/:id', getLessonById);
router.patch('/lessons/:id', updateLesson);
router.delete('/lessons/:id', deleteLesson);
router.patch('/lessons/:id/approve', approveLesson);
router.patch('/lessons/:id/return', returnLesson);

// ASSIGNMENT ROUTES
router.post('/assignments', handlePdfUpload, addAssignment);
router.get('/assignments', getAssignments);
router.get('/assignments/:id', getAssignmentById);
router.get('/assignments/:id/submissions', async (req, res, next) => {
    try {
        const SubmissionModel = require('../models/submission.model.js');
        const data = await SubmissionModel.find({ assignment: req.params.id })
            .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName' } })
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) { next(error); }
});
router.patch('/assignments/:id', handlePdfUpload, updateAssignment);
router.delete('/assignments/:id', deleteAssignment);

// EVENT ROUTES
router.post('/events', addEvent);
router.get('/events', getEvents);
router.get('/events/:id', getEventById);
router.patch('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);

// EXAM ROUTES
router.get('/exams', getExams);
router.get('/exams/:id', getExamById);
router.patch('/exams/:id/publish', publishResults);
router.patch('/exams/:id/return', returnResults);

// QUIZ ROUTES
router.post('/quizzes', handleUserPhotoUpload, addQuiz);
router.get('/quizzes', getQuizzes);
router.get('/quizzes/:id', getQuizById);
router.patch('/quizzes/:id', handleUserPhotoUpload, updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);

// ATTENDANCE ROUTES
router.post('/attendance/bulk', addBulkAttendance);
router.post('/attendance', addAttendance);
router.get('/attendance', getAttendances);
router.get('/attendance/:id', getAttendanceById);
router.patch('/attendance/:id', updateAttendance);
router.delete('/attendance/:id', deleteAttendance);

// HOMEWORK ROUTES
router.post('/homeworks', addHomework);
router.get('/homeworks', getHomeworks);
router.get('/homeworks/:id', getHomeworkById);
router.patch('/homeworks/:id', updateHomework);
router.delete('/homeworks/:id', deleteHomework);

// COMPLAINT ROUTES
router.post('/complaints', handleUserPhotoUpload, addComplaint);
router.get('/complaints', getComplaints);
router.get('/complaints/:id', getComplaintById);
router.patch('/complaints/:id', handleUserPhotoUpload, updateComplaint);
router.delete('/complaints/:id', deleteComplaint);

// RESOURCE ROUTES
router.post('/resources', handlePdfUpload, addResource);
router.get('/resources', getResources);
router.get('/resources/:id', getResourceById);
router.patch('/resources/:id', handlePdfUpload, updateResource);
router.delete('/resources/:id', deleteResource);

// PAYMENT ROUTES
router.get('/payments', getPayments);
router.get('/transactions', getTransactions);
router.get('/payments/:id', getPaymentById);
router.patch('/payments/:id/control-review', reviewControlChange);

module.exports = router;









