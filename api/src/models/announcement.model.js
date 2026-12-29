const { Schema, model } = require('mongoose');

const announcementSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title must be at most 200 characters'],
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true,
        maxlength: [2000, 'Content must be at most 2000 characters'],
    },
    category: {
        type: String,
        enum: ['general', 'academic', 'event', 'holiday', 'other'],
        default: 'general',
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'low',
    },
    targetAudience: {
        type: String,
        enum: ['all', 'students', 'teachers', 'guardians', 'staff', 'academic', 'accountant', 'registrar'],
        default: 'all',
    },
        createdBy: {
        type: Schema.Types.ObjectId,
        required: false,
    },

}, { timestamps: true });

module.exports = model('Announcement', announcementSchema);
