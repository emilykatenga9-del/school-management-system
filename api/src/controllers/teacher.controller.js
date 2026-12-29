const bcrypt = require('bcryptjs');
const TeacherModel = require('../models/teacher.model.js');
const { UserModel } = require('../models/user.model.js');

const addTeacher = async (req, res) => {
    let createdUser = null;
    try {
        const { firstName, lastName, email, password, gender, dateOfBirth, phone, classes, qualificationTitle, qualificationDocument } = req.body;

        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ success: false, message: 'firstName, lastName, email and password are required' });
        }
        if (!qualificationDocument) {
            return res.status(400).json({ success: false, message: 'qualificationDocument is required' });
        }

        const existing = await UserModel.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ success: false, message: 'User with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        createdUser = await UserModel.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: 'teacher',
            gender,
            dateOfBirth,
            contactInfo: { phone: phone || '' },
            photo: req.file ? req.file.path : '',
        });

        const teacher = await TeacherModel.create({
            user: createdUser._id,
            classes: classes || [],
            qualifications: [{ title: qualificationTitle || '', document: qualificationDocument }],
        });

        const populated = await TeacherModel.findById(teacher._id)
            .populate('user', '-password')
            .populate('classes', 'className classCode');

        return res.status(201).json({ success: true, message: 'Teacher created successfully', data: populated });
    } catch (error) {
        if (createdUser) await UserModel.findByIdAndDelete(createdUser._id);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getTeachers = async (req, res) => {
    try {
        const teachers = await TeacherModel.find()
            .populate('user', '-password')
            .populate('classes', 'className classCode')
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: teachers.length, data: teachers });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getTeacherById = async (req, res) => {
    try {
        const teacher = await TeacherModel.findById(req.params.id)
            .populate('user', '-password')
            .populate('classes', 'className classCode');
        if (!teacher) {
            return res.status(404).json({ success: false, message: 'Teacher not found' });
        }
        return res.status(200).json({ success: true, data: teacher });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateTeacher = async (req, res) => {
    try {
        const { firstName, lastName, email, gender, dateOfBirth, phone, classes } = req.body;

        const teacher = await TeacherModel.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ success: false, message: 'Teacher not found' });
        }

        await UserModel.findByIdAndUpdate(teacher.user, {
            firstName,
            lastName,
            gender,
            dateOfBirth,
            ...(phone ? { 'contactInfo.phone': phone } : {}),
            ...(req.file ? { photo: req.file.path } : {}),
        }, { runValidators: true });

        const updated = await TeacherModel.findByIdAndUpdate(req.params.id, {
            classes,
        }, { new: true, runValidators: true })
            .populate('user', '-password')
            .populate('classes', 'className classCode');

        return res.status(200).json({ success: true, message: 'Teacher updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteTeacher = async (req, res) => {
    try {
        const teacher = await TeacherModel.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ success: false, message: 'Teacher not found' });
        }
        await TeacherModel.findByIdAndDelete(req.params.id);
        await UserModel.findByIdAndDelete(teacher.user);
        return res.status(200).json({ success: true, message: 'Teacher deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher };