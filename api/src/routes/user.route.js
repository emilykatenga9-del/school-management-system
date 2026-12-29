const { Router } = require('express');
const { loginUser, getMe, changePassword } = require('../controllers/auth.controller.js');
const { userProtector } = require('../middleware/user.middleware.js');

const router = Router();

router.post('/login', loginUser);
router.use(userProtector);
router.get('/me', getMe);
router.patch('/me/password', changePassword);

module.exports = router;