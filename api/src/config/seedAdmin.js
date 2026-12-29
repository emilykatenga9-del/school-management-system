const bcrypt = require('bcryptjs');
const AdminModel = require('../models/admin.model.js');

const DEFAULT_ADMIN = {
    firstName: 'Emily',
    lastName: 'Katenga',
    email: 'emilykatenga9@gmail.com',
    password: '1707emilykatenga18@#',
    phone: '0686907772',
    role: 'admin',
    isActive: true,
};

const seedAdmin = async () => {
    try {
        const existingAdmin = await AdminModel.findOne({ email: DEFAULT_ADMIN.email });
        if (existingAdmin) {
            console.log(`👨‍🦲 Admin already exists: ${existingAdmin.email}`);
            return existingAdmin;
        }

        const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

        const admin = await AdminModel.create({
            ...DEFAULT_ADMIN,
            password: hashedPassword,
        });

        console.log(`👨‍🦲 Admin seeded successfully: ${admin.email}`);
        return admin;
    } catch (error) {
        console.error('🚨 Failed to seed admin:', error.message);
        throw error;
    }
};

module.exports = seedAdmin;