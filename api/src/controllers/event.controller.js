const EventModel = require('../models/event.model.js');

const populateEvent = (query) => query
    .populate('classes', 'className classCode')
    .populate({ path: 'organizers', populate: { path: 'user', select: 'firstName lastName email' } });

const addEvent = async (req, res) => {
    try {
        const { title, description, startDate, endDate, location, organizers, classes } = req.body;
        if (!title || !description || !startDate || !endDate || !location) {
            return res.status(400).json({ success: false, message: 'title, description, startDate, endDate and location are required' });
        }
        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ success: false, message: 'endDate cannot be before startDate' });
        }
        const event = await EventModel.create({
            title, description, startDate, endDate, location,
            organizers: organizers || [], classes: classes || [],
        });
        const populated = await populateEvent(EventModel.findById(event._id));
        return res.status(201).json({ success: true, message: 'Event created successfully', data: populated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getEvents = async (req, res) => {
    try {
        const events = await populateEvent(EventModel.find()).sort({ startDate: 1 });
        return res.status(200).json({ success: true, count: events.length, data: events });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getEventById = async (req, res) => {
    try {
        const event = await populateEvent(EventModel.findById(req.params.id));
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        return res.status(200).json({ success: true, data: event });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateEvent = async (req, res) => {
    try {
        const { title, description, startDate, endDate, location, organizers, classes, isActive } = req.body;
        const updated = await populateEvent(EventModel.findByIdAndUpdate(req.params.id, {
            title, description, startDate, endDate, location, organizers, classes, isActive,
        }, { new: true, runValidators: true }));
        if (!updated) return res.status(404).json({ success: false, message: 'Event not found' });
        return res.status(200).json({ success: true, message: 'Event updated successfully', data: updated });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const deleted = await EventModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Event not found' });
        return res.status(200).json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { addEvent, getEvents, getEventById, updateEvent, deleteEvent };