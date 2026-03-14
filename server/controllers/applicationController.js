const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { sendApplicationConfirmation, sendStatusChangeNotification } = require('../utils/sendEmail');

exports.apply = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;
    const resume = req.body.resume || req.file?.path;
    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required.' });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.status !== 'open') {
      return res.status(400).json({ success: false, message: 'This job is no longer accepting applications.' });
    }
    const resumeUrl = resume || req.user.resume;
    if (!resumeUrl) {
      return res.status(400).json({ success: false, message: 'Resume is required. Please upload a resume or add one to your profile.' });
    }
    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job.' });
    }
    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resume: resumeUrl,
      coverLetter: coverLetter || '',
    });
    job.applicationCount += 1;
    await job.save();
    const populated = await Application.findById(application._id)
      .populate('job', 'title company')
      .populate('applicant', 'name email');
    sendApplicationConfirmation(
      req.user.email,
      req.user.name,
      job.title,
      job.company
    ).catch(() => {});
    res.status(201).json({ success: true, application: populated });
  } catch (error) {
    next(error);
  }
};

exports.getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { applicant: req.user._id };
    if (status) query.status = status;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;
    const [applications, total] = await Promise.all([
      Application.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(limitNum)
        .populate('job', 'title company companyLogo location type salary deadline'),
      Application.countDocuments(query),
    ]);
    const totalPages = Math.ceil(total / limitNum);
    res.json({
      success: true,
      applications,
      pagination: { page: pageNum, limit: limitNum, total, totalPages },
    });
  } catch (error) {
    next(error);
  }
};

exports.getApplicationsByJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applications.' });
    }
    const applications = await Application.find({ job: req.params.jobId })
      .sort('-createdAt')
      .populate('applicant', 'name email profilePicture skills experience');
    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status is required.' });
    }
    const application = await Application.findById(req.params.id)
      .populate('job', 'title company postedBy')
      .populate('applicant', 'name email');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    const job = await Job.findById(application.job._id);
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application.' });
    }
    application.status = status;
    if (req.body.employerNote !== undefined) application.employerNote = req.body.employerNote;
    await application.save();
    if (['accepted', 'rejected'].includes(status)) {
      sendStatusChangeNotification(
        application.applicant.email,
        application.applicant.name,
        application.job.title,
        application.job.company,
        status
      ).catch(() => {});
    }
    const updated = await Application.findById(application._id)
      .populate('job', 'title company')
      .populate('applicant', 'name email profilePicture skills');
    res.json({ success: true, application: updated });
  } catch (error) {
    next(error);
  }
};

exports.withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    if (String(application.applicant) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application.' });
    }
    await Job.findByIdAndUpdate(application.job._id, { $inc: { applicationCount: -1 } });
    await application.deleteOne();
    res.json({ success: true, message: 'Application withdrawn successfully.' });
  } catch (error) {
    next(error);
  }
};
