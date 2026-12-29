// Multer ni package ya kupokea files kutoka Postman/frontend
const multer = require('multer');

// File inakaa kwenye memory (RAM) kwa muda tu
// Haihifadhiwi kwenye server, kwa sababu baadaye
// uploadFiles() yako inaipeleka Cloudinary
const storage = multer.memoryStorage();

// Tunachuja files: tunaruhusu picha tu
const fileFilter = (req, file, cb) => {
  // file.mimetype mfano: image/png, image/jpeg
  if (file.mimetype.startsWith('image/')) {
    cb(null, true); // kubali file
  } else {
    cb(new Error('Only image files are allowed'), false); // kataa file
  }
};

// Tunatengeneza upload yenyewe
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // file isizidi 5MB
  },
});

// Hii ndiyo router yako inayoita: handleUserPhotoUpload
// 'photo' lazima ilingane na controller: req.files.photo[0]
// maxCount: 1 = picha moja tu
const handleUserPhotoUpload = (req, res, next) => {
  const uploadPhoto = upload.fields([
    { name: 'photo', maxCount: 1 },
  ]);

  // Tuna-run multer, halafu tunashika error yake hapa
  // Bila hii, error ya multer (mfano file kubwa) ingeenda
  // moja kwa moja kwenye error handler na kuonekana kama 500
  uploadPhoto(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    next(); // kila kitu sawa, endelea kwenda updateMyPhoto
  });
};

module.exports = {
  handleUserPhotoUpload,
};
const fs = require('fs');
const path = require('path');
const pdfDir = path.join(__dirname, '../../uploads');
fs.mkdirSync(pdfDir, { recursive: true });
const pdfUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, pdfDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + '.pdf'),
  }),
  fileFilter: (req, file, cb) => file.mimetype === 'application/pdf' ? cb(null, true) : cb(new Error('PDF tu inaruhusiwa'), false),
  limits: { fileSize: 10 * 1024 * 1024 },
});
module.exports.handlePdfUpload = (req, res, next) => {
  pdfUpload.single('file')(req, res, (error) => {
    if (error) return res.status(400).json({ success: false, message: error.message });
    next();
  });
};
