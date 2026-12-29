const jwt = require('jsonwebtoken');
const { UserModel } = require('../models/user.model.js');
const ENV = require('../config/env.js');

const userProtector = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Not authorized. No token provided.' });
        }
        const token = authHeader.split(' ')[1];
        let decoded;
        try {
            decoded = jwt.verify(token, ENV.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({ success: false, message: 'Not authorized. Invalid or expired token' });
        }
        if (decoded.type !== 'user') {
            return res.status(401).json({ success: false, message: 'Not authorized. Invalid token' });
        }
        const user = await UserModel.findById(decoded.id);
        if (!user) return res.status(401).json({ success: false, message: 'Not authorized. User not found.' });
        if (!user.isActive || user.isDeleted) {
            return res.status(403).json({ success: false, message: 'Account is deactivated. Contact support.' });
        }
        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this resource.' });
    }
    next();
};

module.exports = { userProtector, requireRole };