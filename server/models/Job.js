const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  requirements: [{ type: String, trim: true }],
  responsibilities: [{ type: String, trim: true }],
  company: { type: String, required: true, trim: true },
  companyLogo: { type: String, default: '' },
  location: { type: String, default: '' },
  type: {
    type: String,
    enum: ['full-time', 'part-time', 'remote', 'contract', 'internship'],
    default: 'full-time',
  },
  salary: {
    min: { type: Number, default: null },
    max: { type: Number, default: null },
    currency: { type: String, default: 'USD' },
  },
  skills: [{ type: String, trim: true }],
  experience: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead'],
    default: 'mid',
  },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deadline: { type: Date },
  status: {
    type: String,
    enum: ['open', 'closed', 'paused'],
    default: 'open',
  },
  applicationCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

jobSchema.index({ title: 'text', description: 'text', company: 'text', skills: 'text' });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ postedBy: 1 });

const Job = mongoose.model('Job', jobSchema);
module.exports = Job;
