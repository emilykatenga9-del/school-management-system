require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Student = require('../models/student.model.js');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const list = await Student.find({ $or: [{ controlNumber: { $exists: false } }, { controlNumber: null }, { controlNumber: '' }] });
  for (const s of list) { s.controlNumber = undefined; await s.save(); console.log('imepewa:', s.controlNumber); }
  console.log('Jumla waliopata:', list.length);
  await mongoose.disconnect();
})();
