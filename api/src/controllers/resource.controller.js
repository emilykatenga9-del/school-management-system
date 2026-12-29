const ResourceModel = require('../models/resources.model.js');

const populateResource = (query) => query
    .populate('course', 'courseName courseCode')
    .populate('class', 'className classCode');

const addResource = async (req, res) => {
    try {
        const { resourceName, resourceDescription, resourceType, resourceUrl, course, classId } = req.body;
        const url = req.file ? '/uploads/' + req.file.filename : resourceUrl;
        if (!resourceName || !url) {
            return res.status(400).json({ success: false, message: 'resourceName and resourceUrl (or file) are required' });
        }
        const resource = await ResourceModel.create({
            resourceName, resourceDescription, resourceType, resourceUrl: url,
            course: course || null, class: classId || null,
            uploadedBy: req.admin?._id || req.admin?.id || req.user?._id || null,
        });
        const populated = await populateResource(ResourceModel.findById(resource._id));
        return res.status(201).json({ success: true, message: 'Resource created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getResources = async (req, res) => {
    try {
        const filter = {};
        if (req.query.course) filter.course = req.query.course;
        if (req.query.classId) filter.$or = [{ class: req.query.classId }, { class: null }];
        if (req.query.resourceType) filter.resourceType = req.query.resourceType;
        if (req.query.uploadedBy) filter.uploadedBy = req.query.uploadedBy;
        const resources = await populateResource(ResourceModel.find(filter)).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: resources.length, data: resources });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getResourceById = async (req, res) => {
    try {
        const resource = await populateResource(ResourceModel.findById(req.params.id));
        if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
        return res.status(200).json({ success: true, data: resource });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateResource = async (req, res) => {
    try {
        const { classId, ...rest } = req.body;
        const updated = await populateResource(ResourceModel.findByIdAndUpdate(req.params.id, {
            ...rest, ...(classId ? { class: classId } : {}),
            ...(req.file ? { resourceUrl: '/uploads/' + req.file.filename } : {}),
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Resource not found' });
        return res.status(200).json({ success: true, message: 'Resource updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteResource = async (req, res) => {
    try {
        const deleted = await ResourceModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Resource not found' });
        return res.status(200).json({ success: true, message: 'Resource deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addResource, getResources, getResourceById, updateResource, deleteResource };
