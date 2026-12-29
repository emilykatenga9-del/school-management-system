const dotenv = require('dotenv');
dotenv.config();
const dns = require('dns');

// windows/local DNS often open fails mongodb+srv SRV lookups (querySRV ECOUNTERREFUSED) so we need to set the DNS server to
//SRV connection string
dns.setServers(['8.8.8.8','1.1.1.1']);


const ENV= {
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    MONGO_URI: process.env.MONGO_URI,   
    JWT_SECRET:process.env.JWT_SECRET,  
    JWT_EXPIRES_IN:process.env.JWT_EXPIRES_IN,
    FRONTEND_URL:process.env.FRONTEND_URL,
    ADMIN_URL:process.env.ADMIN_URL,
    CLOUDINARY_CLOUD_NAME:process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY:process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET:process.env.CLOUDINARY_API_SECRET,
    MAIL_USER:process.env.MAIL_USER, MAIL_PASS:process.env.MAIL_PASS, MAILTRAP_PORT:process.env.MAILTRAP_PORT,
    MAILTRAP_HOST:process.env.MAILTRAP_HOST,
    MAILTRAP_USERNAME :process.env.MAILTRAP_USERNAME,
    MAILTRAP_PASSWORD:process.env.MAILTRAP_PASSWORD,
    STRIPE_API_KEY:process.env.STRIPE_API_KEY,
    STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY

}

module.exports = ENV;
