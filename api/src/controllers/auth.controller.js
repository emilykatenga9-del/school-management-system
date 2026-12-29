const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { UserModel } = require('../models/user.model.js');
const StudentModel = require('../models/student.model.js');
const TeacherModel = require('../models/teacher.model.js');
const GuardianModel = require('../models/guardian.model.js');
const ENV = require('../config/env.js');

const getProfile = async (user) => {
    if (user.role === 'student') {
        return StudentModel.findOne({ user: user._id })
            .populate('class', 'className classCode')
            .populate({ path: 'guardian', populate: { path: 'user', select: 'firstName lastName email contactInfo' } });
    }
    if (user.role === 'teacher') {
        return TeacherModel.findOne({ user: user._id });
    }
    if (user.role === 'guardian') {
        return GuardianModel.findOne({ user: user._id });
    }
    return null;
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }
        const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password' });
        if (!user.isActive || user.isDeleted) {
            return res.status(403).json({ success: false, message: 'Account is deactivated. Contact support.' });
        }
        const token = jwt.sign(
            { id: user._id, role: user.role, type: 'user' },
            ENV.JWT_SECRET,
            { expiresIn: ENV.JWT_EXPIRES_IN || '7d' }
        );
        user.password = undefined;
        const profile = await getProfile(user);
        return res.status(200).json({ success: true, message: 'Login successful', token, data: { user, profile } });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getMe = async (req, res) => {
    try {
        const profile = await getProfile(req.user);
        return res.status(200).json({ success: true, data: { user: req.user, profile } });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'currentPassword and newPassword are required' });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
        }
        const user = await UserModel.findById(req.user._id).select('+password');
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect' });
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        return res.status(200).json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { loginUser, getMe, changePassword, getProfile };