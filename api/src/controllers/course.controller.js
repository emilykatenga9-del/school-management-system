const CourseModel = require('../models/course.model.js');

const addCourse = async (req, res) => {
    try {
        const { courseName, courseCode, courseDescription, courseType, courseStatus, courseTeachers, courseClasses } = req.body;

        if (!courseName || !courseCode) {
            return res.status(400).json({ success: false, message: 'courseName and courseCode are required' });
        }

        const existing = await CourseModel.findOne({
            $or: [{ courseName }, { courseCode: courseCode.toUpperCase() }],
        });
        if (existing) {
            return res.status(409).json({ success: false, message: 'Course with this name or code already exists' });
        }

        const course = await CourseModel.create({
            courseName,
            courseCode,
            courseDescription,
            courseType,
            courseStatus,
            courseTeachers: courseTeachers || [],
            courseClasses: courseClasses || [],
        });

        return res.status(201).json({ success: true, message: 'Course created successfully', data: course });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getCourses = async (req, res) => {
    try {
        const courses = await CourseModel.find()
            .populate({ path: 'courseTeachers', populate: { path: 'user', select: 'firstName lastName email' } })
            .populate('courseClasses', 'className classCode')
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getCourseById = async (req, res) => {
    try {
        const course = await CourseModel.findById(req.params.id)
            .populate({ path: 'courseTeachers', populate: { path: 'user', select: 'firstName lastName email' } })
            .populate('courseClasses', 'className classCode');
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        return res.status(200).json({ success: true, data: course });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateCourse = async (req, res) => {
    try {
        const { courseName, courseCode, courseDescription, courseType, courseStatus, courseTeachers, courseClasses } = req.body;

        const updated = await CourseModel.findByIdAndUpdate(req.params.id, {
            courseName,
            courseCode,
            courseDescription,
            courseType,
            courseStatus,
            courseTeachers,
            courseClasses,
        }, { new: true, runValidators: true });

        if (!updated) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        return res.status(200).json({ success: true, message: 'Course updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteCourse = async (req, res) => {
    try {
        const deleted = await CourseModel.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        return res.status(200).json({ success: true, message: 'Course deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addCourse, getCourses, getCourseById, updateCourse, deleteCourse };