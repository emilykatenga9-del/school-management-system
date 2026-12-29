const cloudinary = require('../config/cloudinary.js');

const uploadOne = (file, folder) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    { folder: 'school_webapp/' + folder, resource_type: 'image' },
    (error, result) => error ? reject(error) : resolve(result.secure_url)
  );
  stream.end(file.buffer);
});

// req.files ni { photo: [file] } kutoka multer
// Inarudisha { photo: 'https://...' }
const uploadFiles = async (files, folder = 'uploads') => {
  const out = {};
  for (const [field, list] of Object.entries(files || {})) {
    if (list && list[0]) out[field] = await uploadOne(list[0], folder);
  }
  return out;
};

const publicIdFromUrl = (url) => {
  const parts = String(url).split('/upload/')[1];
  if (!parts) return null;
  return parts.replace(/^v\d+\//, '').replace(/\.[^.]+$/, '');
};

const deleteFromCloudinaryMany = async (urls) => {
  for (const url of urls || []) {
    const id = publicIdFromUrl(url);
    if (id) await cloudinary.uploader.destroy(id).catch(() => {});
  }
};

module.exports = { uploadFiles, deleteFromCloudinaryMany };
