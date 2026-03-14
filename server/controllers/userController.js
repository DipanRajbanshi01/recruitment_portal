const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -savedJobs');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user: user.toObject() });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = [
      'name', 'bio', 'location', 'phone', 'profilePicture',
      'resume', 'skills', 'experience', 'education',
      'companyName', 'companyWebsite', 'companyDescription', 'companyLogo',
    ];
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) user[key] = req.body[key];
    });
    await user.save();
    const updated = await User.findById(user._id).select('-password').populate('savedJobs', 'title company location type');
    res.json({ success: true, user: updated });
  } catch (error) {
    next(error);
  }
};

exports.uploadResume = async (req, res, next) => {
  try {
    const url = req.file?.path;
    if (!url) {
      return res.status(400).json({ success: false, message: 'Resume file is required.' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { resume: url },
      { new: true }
    ).select('-password');
    res.json({ success: true, user, resume: url });
  } catch (error) {
    next(error);
  }
};

exports.uploadAvatar = async (req, res, next) => {
  try {
    const url = req.file?.path;
    if (!url) {
      return res.status(400).json({ success: false, message: 'Image file is required.' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePicture: url },
      { new: true }
    ).select('-password');
    res.json({ success: true, user, profilePicture: url });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;
    const [users, total] = await Promise.all([
      User.find(query).select('-password -savedJobs').sort('-createdAt').skip(skip).limit(limitNum),
      User.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / limitNum);
    res.json({
      success: true,
      users,
      pagination: { page: pageNum, limit: limitNum, total, totalPages },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (target.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete admin user.' });
    }
    await Application.deleteMany({ $or: [{ applicant: target._id }, { job: { $in: await Job.find({ postedBy: target._id }).distinct('_id') } }] });
    const jobIds = await Job.find({ postedBy: target._id }).distinct('_id');
    await Application.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ postedBy: target._id });
    await target.deleteOne();
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.banUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (target.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot ban admin user.' });
    }
    target.isBanned = true;
    await target.save();
    res.json({ success: true, message: 'User banned successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.unbanUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    target.isBanned = false;
    await target.save();
    res.json({ success: true, message: 'User unbanned successfully.' });
  } catch (error) {
    next(error);
  }
};
