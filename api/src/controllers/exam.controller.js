const ExamModel = require('../models/exam.model.js');

const populateExam = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode')
    .populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate({ path: 'invigilator', populate: { path: 'user', select: 'firstName lastName' } });

const addExam = async (req, res) => {
    try {
        const { title, subject, examType, course, classId, teacher, examDate, startTime, endTime, duration, venue, totalMarks, passingMarks, description, instructions, students } = req.body;
        if (!title || !subject || !classId || !teacher || !examDate || !startTime || !endTime || !duration || totalMarks === undefined || passingMarks === undefined) {
            return res.status(400).json({ success: false, message: 'title, subject, classId, teacher, examDate, startTime, endTime, duration, totalMarks and passingMarks are required' });
        }
        const exam = await ExamModel.create({
            title, subject, examType, course: course || null, class: classId, teacher,
            examDate, startTime, endTime, duration, venue, totalMarks, passingMarks,
            description, instructions, students: students || [],
        });
        const populated = await populateExam(ExamModel.findById(exam._id));
        return res.status(201).json({ success: true, message: 'Exam created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getExams = async (req, res) => {
    try {
        const filter = {};
        if (req.query.classId) filter.class = req.query.classId;
        if (req.teacherProfile) filter.teacher = { $in: [req.teacherProfile._id, req.user._id] };
        else if (req.query.teacher) filter.teacher = req.query.teacher;
        if (req.query.course) filter.course = req.query.course;
        const exams = await populateExam(ExamModel.find(filter)).sort({ examDate: 1 });
        return res.status(200).json({ success: true, count: exams.length, data: exams });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getExamById = async (req, res) => {
    try {
        const exam = await populateExam(ExamModel.findById(req.params.id))
            .populate({ path: 'results.student', populate: { path: 'user', select: 'firstName lastName email' } });
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.status(200).json({ success: true, data: exam });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateExam = async (req, res) => {
    try {
        const { classId, ...rest } = req.body;
        const updated = await populateExam(ExamModel.findByIdAndUpdate(req.params.id, {
            ...rest, ...(classId ? { class: classId } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.status(200).json({ success: true, message: 'Exam updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteExam = async (req, res) => {
    try {
        const deleted = await ExamModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.status(200).json({ success: true, message: 'Exam deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Mwalimu wa somo: kuingiza/kubadili alama za somo lake (si baada ya kutumwa kwa mkuu)
const updateResults = async (req, res) => {
    try {
        const exam = await ExamModel.findById(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        if (['published','submitted'].includes(exam.resultStatus)) return res.status(403).json({ success: false, message: 'Matokeo yameshatumwa kwa mkuu, hayawezi kubadilishwa. Mwambie academic ayurudishe.' });
        exam.results = req.body.results || [];
        exam.resultStatus = 'draft';
        await exam.save();
        return res.status(200).json({ success: true, message: 'Alama zimehifadhiwa (draft)', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
// Academic: kutuma kwa mkuu
const submitResults = async (req, res) => {
    try {
        const exam = await ExamModel.findById(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        if (!exam.results.length) return res.status(400).json({ success: false, message: 'Hakuna alama za kutuma' });
        exam.resultStatus = 'submitted'; exam.submittedAt = new Date();
        await exam.save();
        return res.status(200).json({ success: true, message: 'Matokeo yametumwa kwa mkuu kupitisha', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
// Mkuu tu: kuruhusu yawe public
const publishResults = async (req, res) => {
    try {
        const exam = await ExamModel.findById(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        if (exam.resultStatus !== 'submitted') return res.status(400).json({ success: false, message: 'Matokeo hayajatumiwa na academic bado' });
        exam.resultStatus = 'published'; exam.publishedAt = new Date(); exam.status = 'completed';
        await exam.save();
        return res.status(200).json({ success: true, message: 'Matokeo yamepublishwa', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
// Mkuu: kurudisha kwa academic warekebishe (haedit mwenyewe)
const returnResults = async (req, res) => {
    try {
        const exam = await ExamModel.findById(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        exam.resultStatus = 'draft';
        await exam.save();
        return res.status(200).json({ success: true, message: 'Matokeo yamerudishwa kwa academic', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
const uploadExamFile = (field) => async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Chagua PDF kwanza' });
        const exam = await ExamModel.findByIdAndUpdate(req.params.id, { [field]: '/uploads/' + req.file.filename }, { new: true });
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.json({ success: true, message: field === 'paperUrl' ? 'Karatasi ya mtihani imepakiwa' : 'Marking scheme imepakiwa', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
const submitPaper = async (req, res) => {
    try {
        const exam = await ExamModel.findById(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        if (!exam.paperUrl) return res.status(400).json({ success: false, message: 'Pakia PDF ya mtihani kwanza' });
        exam.paperStatus = 'submitted'; exam.paperSubmittedAt = new Date(); exam.paperReviewNote = '';
        await exam.save();
        return res.json({ success: true, message: 'Mtihani umetumwa kwa Academic kwa ajili ya kuprint', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
const reviewPaper = (paperStatus) => async (req, res) => {
    try {
        const exam = await ExamModel.findByIdAndUpdate(req.params.id,
            { paperStatus, paperReviewNote: req.body?.note || '' }, { new: true });
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
        return res.json({ success: true, message: paperStatus === 'approved' ? 'Mtihani umekubaliwa, uko tayari kuprint' : 'Mtihani umerudishwa kwa mwalimu', data: exam });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
const approvePaper = reviewPaper('approved');
const returnPaper = reviewPaper('returned');
module.exports = { uploadExamFile, submitPaper, approvePaper, returnPaper, addExam, getExams, getExamById, updateExam, deleteExam, updateResults, submitResults, publishResults, returnResults };
