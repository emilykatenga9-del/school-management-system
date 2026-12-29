const ClassModel = require('../models/class.model.js');

const addClass = async (req, res) => {
    try {
        const { className, classCode, description, grade, academicYear } = req.body;

        if (!className || !classCode) {
            return res.status(400).json({ success: false, message: 'className and classCode are required' });
        }

        const existing = await ClassModel.findOne({ $or: [{ className }, { classCode: classCode.toUpperCase() }] });
        if (existing) {
            return res.status(409).json({ success: false, message: 'Class with this name or code already exists' });
        }

        const newClass = await ClassModel.create({
            className,
            classCode,
            description,
            grade,
            academicYear,
            coverImage: req.file ? req.file.path : null,
        });

        return res.status(201).json({ success: true, message: 'Class created successfully', data: newClass });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getClasses = async (req, res) => {
    try {
        const classes = await ClassModel.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: classes.length, data: classes });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getClassByID = async (req, res) => {
    try {
        const found = await ClassModel.findById(req.params.id);
        if (!found) {
            return res.status(404).json({ success: false, message: 'Class not found' });
        }
        return res.status(200).json({ success: true, data: found });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const upadateClass = async (req, res) => {
    try {
        const { className, classCode, description, grade, academicYear, isActive } = req.body;

        const updated = await ClassModel.findByIdAndUpdate(
            req.params.id,
            {
                className,
                classCode,
                description,
                grade,
                academicYear,
                isActive,
                ...(req.file ? { coverImage: req.file.path } : {}),
            },
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ success: false, message: 'Class not found' });
        }
        return res.status(200).json({ success: true, message: 'Class updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


const deleteClass = async (req, res) => {
    try {
        const deleted = await ClassModel.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Class not found' });
        }
        return res.status(200).json({ success: true, message: 'Class deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addClass, getClasses, getClassByID, upadateClass, deleteClass };


