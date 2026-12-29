const bcrypt = require('bcryptjs');
const { UserModel } = require('../models/user.model.js');

const STAFF = [
  { firstName: 'Academic', lastName: 'Office', email: 'academic@school.ac.tz', password: 'Academic@123', role: 'academic' },
  { firstName: 'Accountant', lastName: 'Office', email: 'accountant@school.ac.tz', password: 'Accountant@123', role: 'accountant' },
  { firstName: 'Registrar', lastName: 'Office', email: 'registrar@school.ac.tz', password: 'Registrar@123', role: 'registrar' },
];

const seedStaff = async () => {
  for (const s of STAFF) {
    const exists = await UserModel.findOne({ email: s.email });
    if (exists) { console.log('Staff already exists: ' + s.email); continue; }
    await UserModel.create({ ...s, password: await bcrypt.hash(s.password, 10) });
    console.log('Staff seeded: ' + s.email + ' (' + s.role + ')');
  }
};
module.exports = seedStaff;

