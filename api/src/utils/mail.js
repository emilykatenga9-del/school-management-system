const nodemailer = require('nodemailer');
const ENV = require('../config/env.js');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: { user: ENV.MAIL_USER, pass: ENV.MAIL_PASS },
});

async function sendResetCode(email, code) {
  await transporter.sendMail({
    from: 'SchoolPro <' + ENV.MAIL_USER + '>',
    to: email,
    subject: 'Msimbo wa kubadili password - SchoolPro',
    text: 'Msimbo wako ni: ' + code + '\nUnatumika kwa dakika 10 tu.',
    html: '<p>Msimbo wako wa kubadili password ni:</p><h1 style="letter-spacing:6px">' + code + '</h1><p>Unatumika kwa dakika 10 tu.</p>',
  });
}

module.exports = { sendResetCode };
