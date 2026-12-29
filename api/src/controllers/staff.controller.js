const bcrypt = require('bcryptjs');
const { UserModel } = require('../models/user.model.js');
const ROLES = ['academic','accountant','registrar'];
const addStaff = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, gender, dateOfBirth, phone } = req.body;
    if (!firstName || !lastName || !email || !password || !ROLES.includes(role))
      return res.status(400).json({ success:false, message:'Jaza jina, email, password na chagua kazi (academic/accountant/registrar)' });
    if (await UserModel.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ success:false, message:'Email hii tayari inatumika' });
    const user = await UserModel.create({ firstName, lastName, email, password: await bcrypt.hash(password,10),
      role, gender: gender || undefined, dateOfBirth: dateOfBirth || undefined,
      contactInfo:{ phone: phone || '' }, photo: req.file ? req.file.path : '' });
    const data = user.toObject(); delete data.password;
    return res.status(201).json({ success:true, message:'Mfanyakazi amesajiliwa', data });
  } catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
const getStaff = async (req, res) => {
  try { const data = await UserModel.find({ role:{ $in:ROLES } }).select('-password').sort({ createdAt:-1 });
    return res.json({ success:true, data }); }
  catch(e){ return res.status(500).json({ success:false, message:e.message }); }
};
module.exports = { addStaff, getStaff };
