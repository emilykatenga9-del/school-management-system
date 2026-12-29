require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI);
  const db = mongoose.connection.db;
  for (const c of ['classes','students','exams','teachers']) {
    const d = await db.collection(c).findOne();
    console.log('==', c, d ? Object.keys(d).join(',') : 'tupu');
    if (c === 'exams' && d) console.log(JSON.stringify(d, null, 1).slice(0, 900));
  }
  await mongoose.disconnect();
})().catch(e => console.log('ERROR:', e.message));
