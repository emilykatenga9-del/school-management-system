const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminModel = require('../../models/admin.model.js');
const ENV = require('../../config/env.js');
const { sendResetCode } = require('../../utils/mail.js');

const hashCode = (code) => crypto.createHash('sha256').update(code).digest('hex');

const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ message: 'Weka email yako' });
    const admin = await AdminModel.findOne({ email });
    if (admin && admin.isActive) {
      const code = String(crypto.randomInt(100000, 1000000));
      admin.resetCodeHash = hashCode(code);
      admin.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
      admin.resetCodeAttempts = 0;
      await admin.save();
      await sendResetCode(email, code);
    }
    res.json({ message: 'Kama email hiyo ipo kwenye mfumo, tumetuma msimbo wa tarakimu 6.' });
  } catch (error) { next(error); }
};

const verifyResetCode = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const code = String(req.body.code || '').trim();
    const admin = await AdminModel.findOne({ email }).select('+resetCodeHash +resetCodeExpires +resetCodeAttempts');
    if (!admin || !admin.resetCodeHash || admin.resetCodeExpires < new Date()) {
      return res.status(400).json({ message: 'Msimbo umeisha muda au si sahihi. Omba mwingine.' });
    }
    if (admin.resetCodeAttempts >= 5) return res.status(429).json({ message: 'Umejaribu mara nyingi. Omba msimbo mpya.' });
    if (hashCode(code) !== admin.resetCodeHash) {
      admin.resetCodeAttempts += 1;
      await admin.save();
      return res.status(400).json({ message: 'Msimbo si sahihi' });
    }
    admin.resetCodeHash = undefined;
    admin.resetCodeExpires = undefined;
    admin.resetCodeAttempts = 0;
    await admin.save();
    const resetToken = jwt.sign({ id: admin._id, purpose: 'admin-password-reset' }, ENV.JWT_SECRET, { expiresIn: '10m' });
    res.json({ message: 'Msimbo umekubaliwa', resetToken });
  } catch (error) { next(error); }
};

const resetPassword = async (req, res, next) => {
  try {
    const { resetToken, newPassword, confirmPassword } = req.body;
    if (!newPassword || newPassword.length < 8) return res.status(400).json({ message: 'Password mpya iwe na herufi 8 au zaidi' });
    if (newPassword !== confirmPassword) return res.status(400).json({ message: 'Password hazifanani' });
    let payload;
    try { payload = jwt.verify(resetToken, ENV.JWT_SECRET); } catch { return res.status(400).json({ message: 'Muda umeisha. Anza tena.' }); }
    if (payload.purpose !== 'admin-password-reset') return res.status(400).json({ message: 'Ombi si sahihi' });
    const admin = await AdminModel.findById(payload.id);
    if (!admin) return res.status(404).json({ message: 'Admin hajapatikana' });
    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();
    res.json({ message: 'Password imebadilishwa. Sasa ingia kwa password mpya.' });
  } catch (error) { next(error); }
};

module.exports = { forgotPassword, verifyResetCode, resetPassword };
