export const JOB_TYPES = [
  { value: 'full-time', label: 'Full Time' },
  { value: 'part-time', label: 'Part Time' },
  { value: 'remote', label: 'Remote' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

export const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry' },
  { value: 'mid', label: 'Mid' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
];

export const APPLICATION_STATUS = {
  pending: { label: 'Pending', color: 'yellow' },
  reviewed: { label: 'Reviewed', color: 'blue' },
  shortlisted: { label: 'Shortlisted', color: 'purple' },
  rejected: { label: 'Rejected', color: 'red' },
  accepted: { label: 'Accepted', color: 'green' },
};

export const USER_ROLES = {
  seeker: 'Job Seeker',
  employer: 'Employer',
  admin: 'Admin',
};
