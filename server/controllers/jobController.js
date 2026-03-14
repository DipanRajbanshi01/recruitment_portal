const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');

exports.getAllJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      type,
      experience,
      skills,
      page = 1,
      limit = 12,
      sort = '-createdAt',
    } = req.query;
    const query = { status: 'open' };
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { company: { $regex: search.trim(), $options: 'i' } },
        { skills: { $in: [new RegExp(search.trim(), 'i')] } },
      ];
    }
    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }
    if (type) {
      const types = Array.isArray(type) ? type : type.split(',');
      query.type = { $in: types };
    }
    if (experience) {
      query.experience = experience;
    }
    if (skills) {
      const skillArr = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim());
      if (skillArr.length) query.skills = { $in: skillArr.map((s) => new RegExp(s, 'i')) };
    }
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;
    const validSort = ['createdAt', '-createdAt', 'salary.max', '-salary.max', 'title', '-title'];
    const sortOption = validSort.includes(sort) ? sort : '-createdAt';
    const [jobs, total] = await Promise.all([
      Job.find(query).sort(sortOption).skip(skip).limit(limitNum).populate('postedBy', 'name companyName companyLogo'),
      Job.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / limitNum);
    res.json({
      success: true,
      jobs,
      pagination: { page: pageNum, limit: limitNum, total, totalPages },
    });
  } catch (error) {
    next(error);
  }
};

exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name companyName companyLogo companyWebsite companyDescription');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.status !== 'open' && req.user?.role !== 'admin' && String(job.postedBy._id) !== String(req.user?._id)) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    job.views += 1;
    await job.save();
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

exports.createJob = async (req, res, next) => {
  try {
    const body = { ...req.body, postedBy: req.user._id };
    if (req.user.companyName) body.company = req.user.companyName;
    if (req.user.companyLogo) body.companyLogo = req.user.companyLogo;
    const job = await Job.create(body);
    const populated = await Job.findById(job._id).populate('postedBy', 'name companyName companyLogo');
    res.status(201).json({ success: true, job: populated });
  } catch (error) {
    next(error);
  }
};

exports.updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job.' });
    }
    const allowed = [
      'title', 'description', 'requirements', 'responsibilities', 'company', 'companyLogo',
      'location', 'type', 'salary', 'skills', 'experience', 'deadline', 'status',
    ];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) job[key] = req.body[key];
    });
    await job.save();
    const updated = await Job.findById(job._id).populate('postedBy', 'name companyName companyLogo');
    res.json({ success: true, job: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job.' });
    }
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.json({ success: true, message: 'Job deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.getEmployerJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .sort('-createdAt')
      .populate('postedBy', 'name companyName companyLogo');
    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

exports.toggleSaveJob = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    const jobId = req.params.id;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    const index = user.savedJobs.indexOf(jobId);
    let saved;
    if (index === -1) {
      user.savedJobs.push(jobId);
      saved = true;
    } else {
      user.savedJobs.splice(index, 1);
      saved = false;
    }
    await user.save();
    const updatedUser = await User.findById(req.user._id).populate('savedJobs', 'title company location type');
    res.json({ success: true, saved, savedJobs: updatedUser.savedJobs });
  } catch (error) {
    next(error);
  }
};
