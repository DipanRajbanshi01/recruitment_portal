const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

exports.sendApplicationConfirmation = async (toEmail, applicantName, jobTitle, companyName) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: `Application submitted: ${jobTitle} at ${companyName}`,
      html: `
        <h2>Application Received</h2>
        <p>Hi ${applicantName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been submitted successfully.</p>
        <p>We'll notify you when the employer reviews your application.</p>
        <p>Good luck!</p>
        <br/>
        <p>— Recruitment Portal</p>
      `,
    });
  } catch (error) {
    console.error('Send application confirmation email error:', error.message);
  }
};

exports.sendStatusChangeNotification = async (toEmail, applicantName, jobTitle, companyName, status) => {
  try {
    const transporter = createTransporter();
    const statusMessage = status === 'accepted'
      ? 'Congratulations! You have been selected for this position.'
      : status === 'rejected'
        ? 'Unfortunately, your application was not successful this time.'
        : `Your application status has been updated to: ${status}.`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: `Application update: ${jobTitle} at ${companyName}`,
      html: `
        <h2>Application Status Update</h2>
        <p>Hi ${applicantName},</p>
        <p>Regarding your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>:</p>
        <p>${statusMessage}</p>
        <br/>
        <p>— Recruitment Portal</p>
      `,
    });
  } catch (error) {
    console.error('Send status change email error:', error.message);
  }
};
