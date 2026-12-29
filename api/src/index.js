const express = require('express');
const cors = require('cors');

const ENV = require('./config/env');
const connectDB = require('./config/database.js');
const { notfound, errorHandler } = require('./middleware/error.middleware.js');
const adminRoutes = require('./routes/admin.route.js');
const userRoutes = require('./routes/user.route.js');
const teacherRoutes = require('./routes/teacher.route.js');
const studentRoutes = require('./routes/student.route.js');
const guardianRoutes = require('./routes/guardian.route.js');
const academicRoutes = require('./routes/academic.route.js');
const accountantRoutes = require('./routes/accountant.route.js');
const registrarRoutes = require('./routes/registrar.route.js');
const seedAdmin = require('./config/seedAdmin.js');
const seedStaff = require('./config/seedStaff.js');

const app = express();

app.use(cors({
    origin: [ENV.FRONTEND_URL, ENV.ADMIN_URL],
    credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static(require('path').join(__dirname, '../uploads')));
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => { Object.defineProperty(req, 'query', { value: { ...req.query }, writable: true, configurable: true }); next(); });

// API HEALTH CHECK
app.get('/api/health', (req, res) => {
    res.status(200).json({
        message: 'API is running',
        version: '1.0.0',
        uptime: process.uptime(),
        status: 'OK',
    });
});

// API ROUTES
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/guardian', guardianRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/accountant', accountantRoutes);
app.use('/api/registrar', registrarRoutes);

// ERROR ROUTES
app.use(notfound);
app.use(errorHandler);

// Connect to database and start server
const startServer = async () => {
    try {
        const conn = await connectDB();
        if (conn.readyState === 1) {
            console.log('âœ… Database connected successfully, starting server...');
            await seedAdmin();
        await seedStaff();
            app.listen(ENV.PORT, () => {
                console.log(`ðŸš€ Server is running on port ${ENV.PORT}`);
            });
        } else {
            console.error('ðŸš¨ Database connection failed');
            process.exit(1);
        }
    } catch (error) {
        console.error('Error connecting to database:', error);
        process.exit(1);
    }
};

startServer();




