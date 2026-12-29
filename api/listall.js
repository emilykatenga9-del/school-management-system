require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI);
  const db = mongoose.connection.db;
  const users = await db.collection('users').find({}).toArray();
  const teachers = await db.collection('teachers').find({}).toArray();
  const tt = await db.collection('timetables').find({}).toArray();
  console.log('USERS:', users.length, '| TEACHERS:', teachers.length, '| VIPINDI:', tt.length);
  users.forEach(u => console.log(u.role, '|', u.firstName, u.lastName, '|', u.email));
  console.log('--- masomo kwenye ratiba ---');
  console.log([...new Set(tt.map(x => x.subject))].join(', '));
  await mongoose.disconnect();
})();
