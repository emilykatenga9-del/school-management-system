const AnnouncementModel = require('../models/announcement.model.js');

const addAnnouncement = async (req, res) => {
    try {
        const { title, content, category, severity, targetAudience } = req.body;
        if (!title || !content) {
            return res.status(400).json({ success: false, message: 'title and content are required' });
        }
        const announcement = await AnnouncementModel.create({
            title, content, category, severity, targetAudience,
            createdBy: req.admin?._id || req.admin?.id || req.user?._id || null,
        });
        return res.status(201).json({ success: true, message: 'Announcement created successfully', data: announcement });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAnnouncements = async (req, res) => {
    try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;
        if (req.query.targetAudience) filter.targetAudience = { $in: req.query.targetAudience.split(',') };
        const announcements = await AnnouncementModel.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: announcements.length, data: announcements });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getAnnouncementById = async (req, res) => {
    try {
        const announcement = await AnnouncementModel.findById(req.params.id);
        if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });
        return res.status(200).json({ success: true, data: announcement });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateAnnouncement = async (req, res) => {
    try {
        const { title, content, category, severity, targetAudience } = req.body;
        const updated = await AnnouncementModel.findByIdAndUpdate(req.params.id, {
            title, content, category, severity, targetAudience,
        }, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ success: false, message: 'Announcement not found' });
        return res.status(200).json({ success: true, message: 'Announcement updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteAnnouncement = async (req, res) => {
    try {
        const deleted = await AnnouncementModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Announcement not found' });
        return res.status(200).json({ success: true, message: 'Announcement deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addAnnouncement, getAnnouncements, getAnnouncementById, updateAnnouncement, deleteAnnouncement };