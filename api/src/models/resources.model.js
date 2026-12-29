const { Schema, model } = require('mongoose');

const resourceSchema = new Schema({
    resourceName: { type: String, required: true, trim: true, maxlength: [50, 'Resource name must be less than 50 characters'] },
    resourceDescription: { type: String, trim: true, default: '', maxlength: [500, 'Resource description must be less than 500 characters'] },
    resourceType: { type: String, enum: ['Document', 'Video', 'Audio', 'Image', 'Other'], default: 'Document' },
    resourceUrl: { type: String, required: true, maxlength: [500, 'Resource URL must be less than 500 characters'] },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    class: { type: Schema.Types.ObjectId, ref: 'Class', default: null },
    uploadedBy: { type: Schema.Types.ObjectId, default: null },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const ResourceModel = model('Resource', resourceSchema);
module.exports = ResourceModel;