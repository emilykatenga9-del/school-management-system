const fs = require('fs');
// Model: fields mpya
let m = fs.readFileSync('api/src/models/exam.model.js', 'utf8');
if (!m.includes('paperUrl')) {
  m = m.replace("    instructions:", "    paperUrl: { type: String, default: '' },\n    markingSchemeUrl: { type: String, default: '' },\n    invigilator: { type: Schema.Types.ObjectId, ref: 'Teacher', default: null },\n    instructions:");
  fs.writeFileSync('api/src/models/exam.model.js', m);
}
// Controller: upload + populate invigilator
let c = fs.readFileSync('api/src/controllers/exam.controller.js', 'utf8');
if (!c.includes('uploadExamFile')) {
  c = c.replace(".populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } });",
    ".populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } })\n    .populate({ path: 'invigilator', populate: { path: 'user', select: 'firstName lastName' } });");
  c = c.replace("module.exports = {",
    `const uploadExamFile = (field) => async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Chagua PDF kwanza' });
        const exam = await ExamModel.findByIdAndUpdate(req.params.id, { [field]: '/uploads/' + req.file.filename }, { new: true });
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.json({ success: true, message: field === 'paperUrl' ? 'Karatasi ya mtihani imepakiwa' : 'Marking scheme imepakiwa', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
module.exports = { uploadExamFile,`);
  fs.writeFileSync('api/src/controllers/exam.controller.js', c);
}
// Routes
let r = fs.readFileSync('api/src/routes/academic.route.js', 'utf8');
if (!r.includes('paper')) {
  r = r.replace("submitResults }", "submitResults, uploadExamFile }");
  r = r.replace("const router = Router();",
    "const { handlePdfUpload } = require('../middleware/multer.middleware.js');\nconst router = Router();");
  r = r.replace("module.exports = router;",
    "router.post('/exams/:id/paper', handlePdfUpload, uploadExamFile('paperUrl'));\nrouter.post('/exams/:id/marking-scheme', handlePdfUpload, uploadExamFile('markingSchemeUrl'));\nmodule.exports = router;");
  fs.writeFileSync('api/src/routes/academic.route.js', r);
}
console.log('Backend ya upload imewashwa');
