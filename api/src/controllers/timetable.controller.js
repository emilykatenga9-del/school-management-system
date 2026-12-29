const Timetable = require('../models/timetable.model.js');
const populate = (q) => q.populate('class', 'className').populate({ path: 'teacher', populate: { path: 'user', select: 'firstName lastName' } });

exports.getTimetable = async (req, res) => {
  try {
    const filter = {};
    if (req.query.classId) filter.class = req.query.classId;
    if (req.query.teacherId) filter.teacher = req.query.teacherId;
    if (req.query.term) filter.term = Number(req.query.term);
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    const data = await populate(Timetable.find(filter)).sort({ day: 1, startTime: 1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.addTimetable = async (req, res) => {
  try {
    const { classId, teacher, subject, day, startTime, endTime, room, term = 1, academicYear = '2027' } = req.body;
    if (endTime <= startTime) return res.status(400).json({ success: false, message: 'Muda wa kumaliza lazima uwe baada ya kuanza' });
    const clash = await Timetable.findOne({ day, term, academicYear, startTime: { $lt: endTime }, endTime: { $gt: startTime }, $or: [{ class: classId }, { teacher }] });
    if (clash) return res.status(409).json({ success: false, message: String(clash.class) === String(classId) ? 'Darasa lina kipindi kingine muda huo' : 'Mwalimu ana kipindi kingine muda huo' });
    const created = await Timetable.create({ class: classId, teacher: teacher || null, subject, day, startTime, endTime, room, term, academicYear });
    const data = await populate(Timetable.findById(created._id));
    res.status(201).json({ success: true, message: 'Kipindi kimeongezwa kwenye ratiba', data });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.deleteTimetable = async (req, res) => {
  try { await Timetable.findByIdAndDelete(req.params.id); res.json({ success: true, message: 'Kipindi kimefutwa' }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.updateTimetable = async (req, res) => {
  try {
    const { classId, teacher, subject, day, startTime, endTime, room, term = 1, academicYear = '2027' } = req.body;
    if (endTime <= startTime) return res.status(400).json({ success: false, message: 'Muda wa kumaliza lazima uwe baada ya kuanza' });
    const clash = await Timetable.findOne({ _id: { $ne: req.params.id }, day, term, academicYear, startTime: { $lt: endTime }, endTime: { $gt: startTime }, $or: [{ class: classId }, ...(teacher ? [{ teacher }] : [])] });
    if (clash) return res.status(409).json({ success: false, message: String(clash.class) === String(classId) ? 'Darasa lina kipindi kingine muda huo' : 'Mwalimu ana kipindi kingine muda huo' });
    await Timetable.findByIdAndUpdate(req.params.id, { class: classId, teacher: teacher || null, subject, day, startTime, endTime, room, term, academicYear });
    res.json({ success: true, message: 'Kipindi kimebadilishwa' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.copyTimetable = async (req, res) => {
  try {
    const { fromTerm, toTerm, academicYear = '2027' } = req.body;
    const src = await Timetable.find({ term: Number(fromTerm), academicYear }).lean();
    if (!src.length) return res.status(400).json({ success: false, message: 'Muhula wa kunakili hauna vipindi' });
    await Timetable.deleteMany({ term: Number(toTerm), academicYear });
    await Timetable.insertMany(src.map(({ _id, createdAt, updatedAt, __v, ...x }) => ({ ...x, term: Number(toTerm) })));
    res.json({ success: true, message: 'Vipindi ' + src.length + ' vimenakiliwa kwenda Term ' + toTerm });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
