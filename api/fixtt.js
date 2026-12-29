require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
(async () => { await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI);
  try { await mongoose.connection.db.collection('timetables').dropIndex('class_1_day_1_startTime_1'); console.log('index ya zamani imefutwa'); } catch (e) { console.log('index:', e.message); }
  await mongoose.connection.db.collection('timetables').updateMany({ term: { $exists: false } }, { $set: { term: 1, academicYear: '2027' } });
  console.log('vipindi vimewekwa Term 1 2027');
  await mongoose.disconnect(); })();
