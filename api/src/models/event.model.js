const { Schema, model } = require('mongoose');

const eventSchema = new Schema({
    title: { type: String, required: true, trim: true, maxlength: [100, 'Title must be less than 100 characters'] },
    description: { type: String, required: true, trim: true, maxlength: [500, 'Description must be less than 500 characters'] },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, required: true, trim: true, maxlength: [200, 'Location must be less than 200 characters'] },
    attendances: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    organizers: [{ type: Schema.Types.ObjectId, ref: 'Teacher' }],
    classes: [{ type: Schema.Types.ObjectId, ref: 'Class' }],
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

const EventModel = model('Event', eventSchema);
module.exports = EventModel;