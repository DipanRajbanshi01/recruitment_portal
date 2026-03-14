const multer = require('multer');
const cloudinary = require('../config/cloudinary');

const memoryStorage = multer.memoryStorage();

const uploadResumeMulter = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed for resume.'), false);
    }
  },
}).single('resume');

const uploadAvatarMulter = multer({
  storage: memoryStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for profile picture.'), false);
    }
  },
}).single('avatar');

function uploadResumeToCloudinary(req, res, next) {
  if (!req.file) return next();
  const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  cloudinary.uploader.upload(
    dataUri,
    {
      folder: 'recruitment-portal/resumes',
      resource_type: 'raw',
    },
    (err, result) => {
      if (err) return next(err);
      req.file.path = result.secure_url;
      next();
    }
  );
}

function uploadAvatarToCloudinary(req, res, next) {
  if (!req.file) return next();
  const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  cloudinary.uploader.upload(
    dataUri,
    {
      folder: 'recruitment-portal/avatars',
      transformation: [{ width: 400, height: 400, crop: 'fill' }],
    },
    (err, result) => {
      if (err) return next(err);
      req.file.path = result.secure_url;
      next();
    }
  );
}

const uploadResume = (req, res, next) => {
  uploadResumeMulter(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) return next();
    uploadResumeToCloudinary(req, res, next);
  });
};

const uploadAvatar = (req, res, next) => {
  uploadAvatarMulter(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) return next();
    uploadAvatarToCloudinary(req, res, next);
  });
};

module.exports = { uploadResume, uploadAvatar };
