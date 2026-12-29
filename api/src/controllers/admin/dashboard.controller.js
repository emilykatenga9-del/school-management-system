const mongoose = require('mongoose');

const getModel = (name) => mongoose.models[name] || null;

const countOf = async (name, filter = {}) => {
    const Model = getModel(name);
    if (!Model) return 0;
    return Model.countDocuments(filter);
};

const recentOf = async (name, limit = 5) => {
    const Model = getModel(name);
    if (!Model) return [];
    return Model.find().sort({ createdAt: -1 }).limit(limit).lean();
};

const firstEnum = (value) => {
    if (Array.isArray(value)) return value[0] || '';
    return value || '';
};

const getAdminDashboard = async (req, res, next) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const [
            totalStudents,
            totalTeachers,
            totalGuardians,
            totalClasses,
            totalCourses,
            totalLessons,
            totalComplaints,
            pendingComplaints,
            totalAnnouncements,
            recentTeachers,
            recentComplaints,
            recentAnnouncements,
        ] = await Promise.all([
            countOf('Student'),
            countOf('Teacher'),
            countOf('Guardian'),
            countOf('Class'),
            countOf('Course'),
            countOf('Lesson'),
            countOf('Complaint'),
            countOf('Complaint', { status: 'pending' }),
            countOf('Announcement'),
            recentOf('Teacher'),
            recentOf('Complaint'),
            recentOf('Announcement'),
        ]);

        return res.status(200).json({
            success: true,
            message: 'Dashboard data fetched successfully',
            data: {
                stats: {
                    totalStudents,
                    totalTeachers,
                    totalGuardians,
                    totalClasses,
                    totalCourses,
                    totalLessons,
                    totalComplaints,
                    pendingComplaints,
                    totalAnnouncements,
                },
                recentTeachers: recentTeachers.map((item) => ({
                    id: String(item._id),
                    createdAt: item.createdAt,
                })),
                recentComplaints: recentComplaints.map((item) => ({
                    id: String(item._id),
                    title: item.title,
                    status: String(firstEnum(item.status) || 'pending').toLowerCase(),
                    severity: String(firstEnum(item.severity) || 'low').toLowerCase(),
                    category: String(firstEnum(item.category) || 'other').toLowerCase(),
                    dateFiled: item.dateFiled || item.createdAt,
                })),
                recentAnnouncements: recentAnnouncements.map((item) => ({
                    id: String(item._id),
                    title: item.title,
                    category: String(firstEnum(item.category) || 'general').toLowerCase(),
                    severity: String(firstEnum(item.severity) || 'low').toLowerCase(),
                    createdAt: item.createdAt,
                })),
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAdminDashboard,
};