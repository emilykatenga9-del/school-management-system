const bcrypt = require('bcryptjs');
const StudentModel = require('../models/student.model.js');
const { UserModel } = require('../models/user.model.js');

const addStudent = async (req, res) => {
    let createdUser = null;
    try {
        const { firstName, lastName, email, password, gender, dateOfBirth, phone, classId, guardian, emergencyContact, idType } = req.body;

        if (!firstName || !lastName || !email || !password || !emergencyContact) {
            return res.status(400).json({ success: false, message: 'firstName, lastName, email, password and emergencyContact are required' });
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
            role: 'student',
            gender,
            dateOfBirth,
            contactInfo: { phone: phone || '' },
            photo: req.file ? req.file.path : '',
        });

        const student = await StudentModel.create({
            user: createdUser._id,
            class: classId || null,
            guardian: guardian || null,
            emergencyContact,
            idType: idType || 'National ID',
        });

        const populated = await StudentModel.findById(student._id)
            .populate('user', '-password')
            .populate('class', 'className classCode');

        return res.status(201).json({ success: true, message: 'Student created successfully', data: populated });
    } catch (error) {
        if (createdUser) await UserModel.findByIdAndDelete(createdUser._id);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getStudents = async (req, res) => {
    try {
        const students = await StudentModel.find()
            .populate('user', '-password')
            .populate('class', 'className classCode')
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: students.length, data: students });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getStudentById = async (req, res) => {
    try {
        const student = await StudentModel.findById(req.params.id)
            .populate('user', '-password')
            .populate('class', 'className classCode');
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        return res.status(200).json({ success: true, data: student });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { firstName, lastName, email, gender, dateOfBirth, phone, classId, guardian, emergencyContact, idType } = req.body;

        const student = await StudentModel.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        await UserModel.findByIdAndUpdate(student.user, {
            firstName,
            lastName,
            gender,
            dateOfBirth,
            ...(phone ? { 'contactInfo.phone': phone } : {}),
            ...(req.file ? { photo: req.file.path } : {}),
        }, { runValidators: true });

        const updated = await StudentModel.findByIdAndUpdate(req.params.id, {
            class: classId,
            guardian,
            emergencyContact,
            idType,
        }, { new: true, runValidators: true })
            .populate('user', '-password')
            .populate('class', 'className classCode');

        return res.status(200).json({ success: true, message: 'Student updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const student = await StudentModel.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        await StudentModel.findByIdAndDelete(req.params.id);
        await UserModel.findByIdAndDelete(student.user);
        return res.status(200).json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const resetStudentPassword = async (req, res) => {
    try {
        const student = await StudentModel.findById(req.params.id);
        if (!student) return res.status(404).json({ success: false, message: 'Mwanafunzi hajapatikana' });
        const newPassword = (req.body.password || '1234').toString();
        if (newPassword.length < 4) return res.status(400).json({ success: false, message: 'Password iwe angalau herufi 4' });
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await UserModel.findByIdAndUpdate(student.user, { password: hashedPassword });
        return res.json({ success: true, message: 'Password imerudishwa kuwa ' + newPassword });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const requestStudentControlChange = async (req, res) => {
  try {
    const { controlNumber, reason } = req.body;
    if (!controlNumber || !reason) return res.status(400).json({ success:false, message:'Weka control number mpya na sababu' });
    const clash = await StudentModel.findOne({ controlNumber: controlNumber.trim(), _id:{ $ne:req.params.id } });
    if (clash) return res.status(409).json({ success:false, message:'Control number hii tayari inatumika' });
    const s = await StudentModel.findByIdAndUpdate(req.params.id,
      { pendingControlNumber: controlNumber.trim(), controlChangeReason: reason, controlChangeStatus:'pending',
        controlChangeBy: (req.user?.firstName||'') + ' ' + (req.user?.lastName||'') }, { new:true });
    if (!s) return res.status(404).json({ success:false, message:'Mwanafunzi hajapatikana' });
    return res.json({ success:true, message:'Ombi limetumwa kwa Mkuu', data:s });
  } catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
const reviewStudentControlChange = async (req, res) => {
  try {
    const s = await StudentModel.findById(req.params.id);
    if (!s || s.controlChangeStatus !== 'pending') return res.status(400).json({ success:false, message:'Hakuna ombi linalosubiri' });
    if (req.body.approve) { s.controlNumber = s.pendingControlNumber; s.controlChangeStatus = 'approved'; }
    else s.controlChangeStatus = 'rejected';
    s.pendingControlNumber = ''; await s.save();
    return res.json({ success:true, message: req.body.approve ? 'Imepitishwa, control number imebadilika' : 'Ombi limekataliwa', data:s });
  } catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
module.exports = { requestStudentControlChange, reviewStudentControlChange, addStudent, getStudents, getStudentById, updateStudent, deleteStudent, resetStudentPassword };