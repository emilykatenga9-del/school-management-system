require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;
const pick = a => a[Math.floor(Math.random() * a.length)];
const mark = () => Math.round(25 + Math.random() * 73);
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI);
  const db = mongoose.connection.db;
  const C = n => db.collection(n);
  const now = new Date();
  // futa mfano wa awali
  await C('exams').deleteMany({ description: 'MFANO' });
  const oldUsers = await C('users').find({ email: /@mfano\.school$/ }).project({ _id: 1 }).toArray();
  await C('students').deleteMany({ user: { $in: oldUsers.map(u => u._id) } });
  await C('teachers').deleteMany({ user: { $in: oldUsers.map(u => u._id) } });
  await C('users').deleteMany({ email: /@mfano\.school$/ });
  const sampleTeacher = await C('users').findOne({ email: 'teacher@test.com' });
  const hash = sampleTeacher.password;
  // madarasa
  const romans = ['I','II','III','IV','V','VI'];
  const classes = [];
  for (let g = 1; g <= 6; g++) {
    let cls = await C('classes').findOne({ grade: g }) || await C('classes').findOne({ className: new RegExp('Form ' + ['One','Two','Three','Four','Five','Six'][g-1], 'i') });
    if (cls) { await C('classes').updateOne({ _id: cls._id }, { $set: { grade: g, className: 'Form ' + romans[g-1] + ' A', isActive: true } }); }
    else {
      const r = await C('classes').insertOne({ className: 'Form ' + romans[g-1] + ' A', classCode: 'F' + g + 'A', grade: g, academicYear: '2026', students: [], teachers: [], courses: [], isActive: true, announcements: [], assignments: [], events: [], resources: [], notifications: [], exams: [], quizzes: [], complaints: [], createdAt: now, updatedAt: now });
      cls = { _id: r.insertedId };
    }
    classes.push({ _id: cls._id, grade: g });
  }
  // walimu wa masomo
  const oSubjects = ['Kiswahili','English','Mathematics','Biology','Chemistry','Physics','History','Geography','Civics'];
  const aSubjects = ['General Studies','History','Geography','Kiswahili','English','Economics','Mathematics','Biology','Chemistry','Physics'];
  const allSubjects = [...new Set([...oSubjects, ...aSubjects])];
  const teacherNames = [['Amina','Juma'],['Baraka','Mushi'],['Neema','Kimaro'],['David','Lyimo'],['Grace','Mrema'],['Joseph','Swai'],['Maria','Kavishe'],['Peter','Massawe'],['Sarah','Urassa'],['John','Mtei'],['Anna','Shirima'],['Michael','Komba']];
  const subjectTeacher = {};
  for (let i = 0; i < allSubjects.length; i++) {
    const [fn, ln] = teacherNames[i % teacherNames.length];
    const r = await C('users').insertOne({ firstName: fn, lastName: ln, email: 'mwalimu' + (i+1) + '@mfano.school', password: hash, role: 'teacher', gender: i % 2 ? 'male' : 'female', isActive: true, createdAt: now, updatedAt: now });
    await C('teachers').insertOne({ user: r.insertedId, students: [], classes: classes.map(c => c._id), assignments: [], announcements: [], events: [], qualifications: [], identification: { document: 'MFANO' }, createdAt: now, updatedAt: now });
    subjectTeacher[allSubjects[i]] = r.insertedId;
    console.log('Mwalimu:', fn, ln, '-', allSubjects[i], '- mwalimu' + (i+1) + '@mfano.school');
  }
  // wanafunzi
  const firsts = ['Aisha','Brian','Catherine','Daniel','Esther','Frank','Glory','Hassan','Irene','James','Kelvin','Lucia','Musa','Naomi','Omari','Pendo','Rehema','Samuel','Tumaini','Victor'];
  const lasts = ['Abdallah','Bakari','Charles','Dominic','Edward','Faraji','George','Hamisi','Iddi','Juma','Kassim','Lucas','Magesa','Nuru','Omary','Paulo','Rashid','Salum','Thomas','Yusuph'];
  let examCount = 0;
  for (const cls of classes) {
    const studentIds = [];
    for (let i = 0; i < 15; i++) {
      const fn = firsts[(i * 7 + cls.grade) % 20], ln = lasts[(i * 11 + cls.grade * 3) % 20];
      const u = await C('users').insertOne({ firstName: fn, lastName: ln, email: 'f' + cls.grade + 's' + (i+1) + '@mfano.school', password: hash, role: 'student', gender: i % 2 ? 'male' : 'female', isActive: true, createdAt: now, updatedAt: now });
      const s = await C('students').insertOne({ user: u.insertedId, class: cls._id, combination: cls.grade >= 5 ? pick(['HGL','HKL','PCB','CBG','EGM']) : '', character: [], assignments: [], announcements: [], events: [], resources: [], exams: [], quizzes: [], createdAt: now, updatedAt: now });
      studentIds.push(s.insertedId);
    }
    await C('classes').updateOne({ _id: cls._id }, { $set: { students: studentIds } });
    const subjects = cls.grade <= 4 ? oSubjects : aSubjects;
    for (const sub of subjects) {
      for (const type of ['midterm','final']) {
        await C('exams').insertOne({ title: sub + ' - Form ' + romans[cls.grade-1], description: 'MFANO', subject: sub, examType: type, course: null, class: cls._id, teacher: subjectTeacher[sub], students: studentIds, examDate: now, startTime: '08:00', endTime: '11:00', duration: 180, venue: '', totalMarks: 100, passingMarks: 40, instructions: '', status: 'completed', resultStatus: 'published', submittedAt: now, publishedAt: now, isActive: true, results: studentIds.map(sid => Math.random() < 0.03 ? { student: sid, marksObtained: 0, grade: '', remarks: '', isAbsent: true } : { student: sid, marksObtained: mark(), grade: '', remarks: '', isAbsent: false }), createdAt: now, updatedAt: now });
        examCount++;
      }
    }
    console.log('Form', romans[cls.grade-1], ': wanafunzi 15, masomo', subjects.length);
  }
  console.log('IMEKAMILIKA. Mitihani:', examCount);
  await mongoose.disconnect();
})().catch(e => console.log('ERROR:', e.message));
