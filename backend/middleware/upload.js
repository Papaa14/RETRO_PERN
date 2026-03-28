const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|mp4|mov|avi/;
  if (allowed.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new Error('Invalid file type only allowed are jpeg,jpg,png,gif,mp4,mov,avi'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max (videos)
});

// Validate image minimum size (200KB) after upload
const validateImageSize = (req, res, next) => {
  if (req.file && req.file.mimetype.startsWith('image/')) {
    if (req.file.size < 200 * 1024) {
      return res.status(400).json({ error: 'Image must be at least 200KB' });
    }
  }
  next();
};

module.exports = { upload, validateImageSize };
