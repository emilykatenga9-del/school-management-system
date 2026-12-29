const { Router } = require('express');
const { userProtector, requireRole } = require('../middleware/user.middleware.js');
const { handleUserPhotoUpload } = require('../middleware/multer.middleware.js');
const { requestControlChange, addPayment, getPayments, getPaymentById, recordPayment, updatePayment, deletePayment } = require('../controllers/payment.controller.js');
const { getStudents, requestStudentControlChange } = require('../controllers/student.controller.js');
const { getClasses } = require('../controllers/class.controller.js');
const { getGuardians } = require('../controllers/guardian.controller.js');
const { getAnnouncements } = require('../controllers/announcement.controller.js');
const { getTransactions } = require('../controllers/paymentTransaction.controller.js');
const router = Router();
router.use(userProtector, requireRole('accountant'));
router.get('/students', getStudents);
router.patch('/students/:id/control-request', requestStudentControlChange);
router.post('/payments', handleUserPhotoUpload, addPayment);
router.get('/payments', getPayments);
router.get('/payments/:id', getPaymentById);
router.patch('/payments/:id/record', handleUserPhotoUpload, recordPayment);
router.patch('/payments/:id/control-request', requestControlChange);
router.patch('/payments/:id', handleUserPhotoUpload, updatePayment);
router.delete('/payments/:id', deletePayment);
router.get('/classes', getClasses);
router.get('/guardians', getGuardians);
router.get('/announcements', (req, res, next) => { req.query.targetAudience = 'all,staff,accountant'; next(); }, getAnnouncements);
router.get('/transactions', getTransactions);
module.exports = router;




