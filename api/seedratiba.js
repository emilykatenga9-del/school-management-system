require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const DATA = require('./ratibadata.json');
const rows = Object.entries(DATA).flatMap(([cls, slots]) => slots.map(x => [x[0], cls, ...x.slice(1)]));
const TEACHERS = { RC:['Raphael','Chiza'], FT:['Familic','Tumain'], JK:['Justin','Kalukwembe'], JM:['Jusline','Mpaliye'], FN:['Fabian','Nyakirongote'], AM:['Azory','Mabuga'], MM:['Maxmilian','Mwenda'], CN:['Claus','Ndilaliha'], AY:['Aniceth','Yankana'], SN:['Suzana','Nyange'], SP:['Shedrack','Petro'], JN:['John','Ntabagara'], IM:['Ilakoze','Masabile'], EE:['Epafradito','Emmanuel'], EJ:['Engrebert','Joseph'], MG:['Marco','Gervas'], AN:['A','N'], EM:['E','M'], LL:['L','L'] };
const GRADES = { 'FORM I':1,'FORM II':2,'FORM III':3,'FORM IVA':4,'FORM IVB':4,'FORM V':5,'FORM VI':6 };
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI);
  console.log('IMEUNGANISHA'); const db = mongoose.connection.db, C = n => db.collection(n), now = new Date();
  try { await C('timetables').dropIndex('teacher_1_day_1_startTime_1'); } catch {}
  const hash = (await C('users').findOne({ email: 'teacher@test.com' })).password;
  const teacherId = {};
  for (const [code, [fn, ln]] of Object.entries(TEACHERS)) {
    const email = (fn + '.' + ln).toLowerCase().replace(/[^a-z.]/g, '') + '@stnewman.ac.tz';
    let u = await C('users').findOne({ email });
    if (!u) { const r = await C('users').insertOne({ firstName: fn, lastName: ln, email, password: hash, role: 'teacher', isActive: true, createdAt: now, updatedAt: now }); u = { _id: r.insertedId }; }
    let t = await C('teachers').findOne({ user: u._id });
    if (!t) { const r = await C('teachers').insertOne({ user: u._id, students: [], classes: [], assignments: [], announcements: [], events: [], qualifications: [], identification: { document: code }, createdAt: now, updatedAt: now }); t = { _id: r.insertedId }; }
    teacherId[code] = t._id;
  }
  const classId = {};
  for (const [name, grade] of Object.entries(GRADES)) {
    let cls = await C('classes').findOne({ className: name }) || (name !== 'FORM IVB' ? await C('classes').findOne({ grade }) : null);
    if (cls) await C('classes').updateOne({ _id: cls._id }, { $set: { className: name, grade, isActive: true } });
    else { const r = await C('classes').insertOne({ className: name, classCode: name.replace(/ /g,''), grade, academicYear: '2027', students: [], teachers: [], courses: [], isActive: true, announcements: [], assignments: [], events: [], resources: [], notifications: [], exams: [], quizzes: [], complaints: [], createdAt: now, updatedAt: now }); cls = { _id: r.insertedId }; }
    classId[name] = cls._id;
  }
  console.log('WALIMU NA MADARASA TAYARI'); await C('timetables').deleteMany({}); console.log('VIPINDI VYA ZAMANI VIMEFUTWA');
  let n = 0, skipped = 0;
  for (const r of rows) {
    const clsName = (r[1] || '').replace('FOR,M', 'FORM').trim();
    const time = (r[0] || '').match(/^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/);
    if (!GRADES[clsName] || !time) continue;
    for (let day = 1; day <= 5; day++) {
      const cell = (r[day + 1] || '').trim();
      if (!cell) { skipped++; continue; }
      const m = cell.match(/[-–]\s*(?:SR,?\s*)?([A-Z])\.?([A-Z])\b/);
      const code = m ? m[1] + m[2] : null;
      await C('timetables').insertOne({ class: classId[clsName], teacher: teacherId[code] || null, subject: cell, day, startTime: time[1].padStart(5,'0'), endTime: time[2].padStart(5,'0'), room: '', createdAt: now, updatedAt: now });
      n++;
    }
  }
  console.log('IMEKAMILIKA. Vipindi:', n, '| vilivyoachwa wazi:', skipped);
  await mongoose.disconnect();
})().catch(e => console.log('ERROR:', e.message));


