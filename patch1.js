const fs = require('fs');
const patch = (file, anchor, add) => {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(add.slice(0, 40))) { console.log('tayari:', file); return; }
  if (!s.includes(anchor)) { console.log('HAIKUPATIKANA anchor:', file); return; }
  fs.writeFileSync(file, s.replace(anchor, anchor + add));
  console.log('imeongezwa:', file);
};

// 1. Student: character + combination (A-Level)
patch('api/src/models/student.model.js',
  "    emergencyContact:",
  "    character: { type: Object, default: {} },\n    combination: { type: String, trim: true, default: '' },\n");

// 2. Academic: kuhifadhi character/combination
patch('api/src/routes/academic.route.js',
  "const router = Router();",
  "\nconst StudentModel = require('../models/student.model.js');");
patch('api/src/routes/academic.route.js',
  "router.get('/students', getStudents);",
  "\nrouter.patch('/students/:id/results-info', async (req, res) => { try { const s = await StudentModel.findByIdAndUpdate(req.params.id, { character: req.body.character, combination: req.body.combination }, { new: true }); if (!s) return res.status(404).json({ success: false, message: 'Mwanafunzi hajapatikana' }); return res.json({ success: true, data: s }); } catch (e) { return res.status(500).json({ success: false, message: e.message }); } });");

// 3. Teacher: kuona matokeo ya madarasa yake yote + character
patch('api/src/routes/teacher.route.js',
  "router.get('/announcements', (req, res, next) => { req.query.targetAudience = 'all,staff,teachers'; next(); }, getAnnouncements);",
  "\nrouter.get('/results-data', async (req, res) => { try { const classes = await ClassModel.find({ $or: [{ teachers: req.teacherProfile._id }, { _id: { $in: req.teacherProfile.classes || [] } }] }); const ids = classes.map(c => c._id); const exams = await ExamModel.find({ class: { $in: ids } }).select('title subject examType class teacher totalMarks results resultStatus'); const students = await StudentModel.find({ class: { $in: ids } }).populate('user', 'firstName lastName gender').populate('class', 'className classCode grade'); return res.json({ success: true, data: { classes, exams, students, myTeacherId: req.teacherProfile._id } }); } catch (e) { return res.status(500).json({ success: false, message: e.message }); } });\nrouter.patch('/students/:id/results-info', async (req, res) => { try { const s = await StudentModel.findById(req.params.id); if (!s) return res.status(404).json({ success: false, message: 'Mwanafunzi hajapatikana' }); const mine = (req.teacherProfile.classes || []).map(String); const cls = await ClassModel.findById(s.class); const isMine = mine.includes(String(s.class)) || (cls && (cls.teachers || []).map(String).includes(String(req.teacherProfile._id))); if (!isMine) return res.status(403).json({ success: false, message: 'Si darasa lako' }); s.character = req.body.character; if (req.body.combination !== undefined) s.combination = req.body.combination; await s.save(); return res.json({ success: true, data: s }); } catch (e) { return res.status(500).json({ success: false, message: e.message }); } });\n");
