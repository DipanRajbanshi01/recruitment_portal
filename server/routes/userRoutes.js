const express = require('express');
const router = express.Router();
const {
  getPublicProfile,
  updateProfile,
  uploadResume,
  uploadAvatar,
  getAllUsers,
  deleteUser,
  banUser,
  unbanUser,
} = require('../controllers/userController');
const { verifyToken, roleGuard } = require('../middleware/authMiddleware');
const { uploadResume: uploadResumeMw, uploadAvatar: uploadAvatarMw } = require('../middleware/uploadMiddleware');

router.get('/profile/:id', getPublicProfile);
router.put('/profile', verifyToken, updateProfile);
router.post('/upload/resume', verifyToken, roleGuard('seeker'), uploadResumeMw, uploadResume);
router.post('/upload/avatar', verifyToken, uploadAvatarMw, uploadAvatar);
router.get('/admin/users', verifyToken, roleGuard('admin'), getAllUsers);
router.delete('/admin/users/:id', verifyToken, roleGuard('admin'), deleteUser);
router.put('/admin/users/:id/ban', verifyToken, roleGuard('admin'), banUser);
router.put('/admin/users/:id/unban', verifyToken, roleGuard('admin'), unbanUser);

module.exports = router;
