const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getEmployerJobs,
  toggleSaveJob,
} = require('../controllers/jobController');
const { verifyToken, roleGuard } = require('../middleware/authMiddleware');

router.get('/', getAllJobs);
router.get('/employer/myjobs', verifyToken, roleGuard('employer'), getEmployerJobs);
router.get('/:id', getJobById);
router.post('/', verifyToken, roleGuard('employer'), createJob);
router.put('/:id', verifyToken, updateJob);
router.delete('/:id', verifyToken, deleteJob);
router.post('/:id/save', verifyToken, roleGuard('seeker'), toggleSaveJob);

module.exports = router;
