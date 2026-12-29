const ComplaintModel = require('../models/complaint.model.js');

const populateComplaint = (query) => query
    .populate({ path: 'reporter', populate: { path: 'user', select: 'firstName lastName email' } })
    .populate({ path: 'reportedParty', populate: { path: 'user', select: 'firstName lastName email' } });

const addComplaint = async (req, res) => {
    try {
        const { title, description, category, severity, reporter, reporterModel, reportedParty, reportedPartyModel } = req.body;
        if (!title || !description || !category || !reporter || !reporterModel) {
            return res.status(400).json({ success: false, message: 'title, description, category, reporter and reporterModel are required' });
        }
        const complaint = await ComplaintModel.create({
            title, description, category, severity, reporter, reporterModel,
            reportedParty: reportedParty || null,
            reportedPartyModel: reportedParty ? reportedPartyModel : null,
            photoEvidence: req.file ? [req.file.path] : [],
        });
        const populated = await populateComplaint(ComplaintModel.findById(complaint._id));
        return res.status(201).json({ success: true, message: 'Complaint filed successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getComplaints = async (req, res) => {
    try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.category) filter.category = req.query.category;
        if (req.query.severity) filter.severity = req.query.severity;
        const complaints = await populateComplaint(ComplaintModel.find(filter)).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: complaints.length, data: complaints });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getComplaintById = async (req, res) => {
    try {
        const complaint = await populateComplaint(ComplaintModel.findById(req.params.id));
        if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
        return res.status(200).json({ success: true, data: complaint });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateComplaint = async (req, res) => {
    try {
        const updates = { ...req.body };
        if (updates.status === 'Resolved' && !updates.resolutionDate) {
            updates.resolutionDate = new Date();
        }
        if (req.file) updates.photoEvidence = [req.file.path];
        const updated = await populateComplaint(ComplaintModel.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Complaint not found' });
        return res.status(200).json({ success: true, message: 'Complaint updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteComplaint = async (req, res) => {
    try {
        const deleted = await ComplaintModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Complaint not found' });
        return res.status(200).json({ success: true, message: 'Complaint deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint };