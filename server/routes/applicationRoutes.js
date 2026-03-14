const express = require('express');
const router = express.Router();
const {
  apply,
  getMyApplications,
  getApplicationsByJob,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController');
const { verifyToken, roleGuard } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

router.post('/', verifyToken, roleGuard('seeker'), uploadResume, apply);
router.get('/my', verifyToken, roleGuard('seeker'), getMyApplications);
router.get('/job/:jobId', verifyToken, getApplicationsByJob);
router.put('/:id/status', verifyToken, updateApplicationStatus);
router.delete('/:id', verifyToken, withdrawApplication);

module.exports = router;
