const bcrypt = require('bcryptjs');
const GuardianModel = require('../models/guardian.model.js');
const { UserModel } = require('../models/user.model.js');

const addGuardian = async (req, res) => {
    let createdUser = null;
    try {
        const { firstName, lastName, email, password, gender, dateOfBirth, phone, students, idType } = req.body;

        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ success: false, message: 'firstName, lastName, email and password are required' });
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
            role: 'guardian',
            gender,
            dateOfBirth,
            contactInfo: { phone: phone || '' },
            photo: req.file ? req.file.path : '',
        });

        const guardian = await GuardianModel.create({
            user: createdUser._id,
            students: students || [],
            idType: idType || 'National ID',
        });

        const populated = await GuardianModel.findById(guardian._id)
            .populate('user', '-password')
            .populate({ path: 'students', populate: { path: 'user', select: 'firstName lastName email' } });

        return res.status(201).json({ success: true, message: 'Guardian created successfully', data: populated });
    } catch (error) {
        if (createdUser) await UserModel.findByIdAndDelete(createdUser._id);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getGuardians = async (req, res) => {
    try {
        const guardians = await GuardianModel.find()
            .populate('user', '-password')
            .populate({ path: 'students', populate: { path: 'user', select: 'firstName lastName email' } })
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: guardians.length, data: guardians });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getGuardianById = async (req, res) => {
    try {
        const guardian = await GuardianModel.findById(req.params.id)
            .populate('user', '-password')
            .populate({ path: 'students', populate: { path: 'user', select: 'firstName lastName email' } });
        if (!guardian) {
            return res.status(404).json({ success: false, message: 'Guardian not found' });
        }
        return res.status(200).json({ success: true, data: guardian });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateGuardian = async (req, res) => {
    try {
        const { firstName, lastName, email, gender, dateOfBirth, phone, students, idType } = req.body;

        const guardian = await GuardianModel.findById(req.params.id);
        if (!guardian) {
            return res.status(404).json({ success: false, message: 'Guardian not found' });
        }

        await UserModel.findByIdAndUpdate(guardian.user, {
            firstName,
            lastName,
            gender,
            dateOfBirth,
            ...(phone ? { 'contactInfo.phone': phone } : {}),
            ...(req.file ? { photo: req.file.path } : {}),
        }, { runValidators: true });

        const updated = await GuardianModel.findByIdAndUpdate(req.params.id, {
            students,
            idType,
        }, { new: true, runValidators: true })
            .populate('user', '-password')
            .populate({ path: 'students', populate: { path: 'user', select: 'firstName lastName email' } });

        return res.status(200).json({ success: true, message: 'Guardian updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteGuardian = async (req, res) => {
    try {
        const guardian = await GuardianModel.findById(req.params.id);
        if (!guardian) {
            return res.status(404).json({ success: false, message: 'Guardian not found' });
        }
        await GuardianModel.findByIdAndDelete(req.params.id);
        await UserModel.findByIdAndDelete(guardian.user);
        return res.status(200).json({ success: true, message: 'Guardian deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addGuardian, getGuardians, getGuardianById, updateGuardian, deleteGuardian };