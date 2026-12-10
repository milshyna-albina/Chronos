const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOption = {
    from: `Chronos Support <${process.env.EMAIL_USER}>`,
    to: to,
    subject: subject,
    html: html
  };

  return transporter.sendMail(mailOption);
};

const wrapLayout = (content, footer) => `
  <div style="max-width: 520px; margin: 0 auto; padding: 40px 30px;
              font-family: Arial, sans-serif; background-color: #fff9fb;
              color: #96625E; text-align: center; border: 1.5px solid #ffa8bd; border-radius: 16px;">
      ${content}
      <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #ffa8bd;
                  font-size: 12px;color: #FFA8BD;">
          ${footer}
      </div>
  </div>
`;

const titleStyle = `
  margin: 0 0 30px; font-size: 16px; line-height: 1.6; color: #96625E;
`;
const linkStyle = `
  display: inline-block; padding: 16px 32px; background-color: #ffa8bd;
  color: #ffffff; text-decoration: none; font-size: 16px;
  font-weight: bold; border-radius: 12px;margin-bottom: 0;
`;

const sendConfirmationEmail = async (email, code) => {
  const htmlContent = wrapLayout(`
      <p style="${titleStyle}">
          Thank you for registering!<br/>
          Enter the code below to confirm your email address.
      </p>
      <div style="display: inline-block; padding: 18px 28px; background-color: #FFFFFF;
                  border: 1px solid #ffa8bd; border-radius: 12px;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 10px;
                       margin-right: -10px; color: #96625E;">
              ${code}
          </span>
      </div>
      <p style="margin: 25px 0 0; font-size: 13px; color: #96625E;">
          Please do not share this code with anyone.
      </p>
  `, `If you did not create an account, you can safely ignore this email.`);

  return sendEmail({
    to: email,
    subject: 'Registration Confirmation Code',
    html: htmlContent
  });
};

const sendResetPasswordEmail = async (email, token) => {
  const url = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const htmlContent = wrapLayout(`
      <p style="${titleStyle}">
          We received a request to reset your password.<br/>
          Click the button below to create a new one.
      </p>
      <a
          href="${url}"
          style="${linkStyle}">
          Reset password
      </a>
      <p style="margin: 25px 0 0 0; font-size: 13px; color: #96625E;">
          Or copy and paste this link into your browser:
      </p>
      <p style="margin: 10px 0 0; font-size: 13px; word-break: break-all; color: #96625E;">
          ${url}
      </p>
  `, `If you did not request a password reset, you can safely ignore this email.`);

  return sendEmail({
    to: email,
    subject: 'Password Reset',
    html: htmlContent
  });
};

const sendInviteEmail = async (email, calendar, owner) => {
  const url = `${process.env.FRONTEND_URL}/calendar/invites?id=${calendar.id}`;
  const htmlContent = wrapLayout(`
      <p style="${titleStyle}">
          <strong>@${owner}</strong> has invited you to collaborate on the calendar
          <strong>"${calendar.name}"</strong>.
      </p>
      <p style="margin: 0 0 25px 0; font-size: 14px; color: #96625E;">
          You can accept or decline this request. This invitation will expire in
          <strong>7 days</strong>.
      </p>
      <a
          href="${url}"
          style="${linkStyle}">
          View Invitation
      </a>
  `, `If you were not expecting this invitation, you can safely ignore this email.`);

  return sendEmail({
    to: email,
    subject: `Calendar Invitation: ${calendar.name}`,
    html: htmlContent
  });
};

const sendInviteToEventEmail = async (email, event, user) => {
  const url = `${process.env.FRONTEND_URL}/event/invites?id=${event.id}`;
  const htmlContent = wrapLayout(`
      <p style="${titleStyle}">
          <strong>@${user}</strong> has invited you to collaborate on the event
          <strong>"${event.name}"</strong>.
      </p>
      <p style="margin: 0 0 25px 0; font-size: 14px; color: #96625E;">
          You can accept or decline this request. This invitation will expire in
          <strong>7 days</strong>.
      </p>
      <a
          href="${url}"
          style="${linkStyle}">
          View Invitation
      </a>
  `, `If you were not expecting this invitation, you can safely ignore this email.`);

  return sendEmail({
    to: email,
    subject: `Event Invitation: ${event.name}`,
    html: htmlContent
  });
}

const sendReminderEmail = async (email, event, time) => {
  const htmlContent = wrapLayout(`
      <p style="${titleStyle}">
          Event <strong>"${event.name}"</strong>
          ${time > 0 ? `will begin in ${time} minutes` : 'has begun'}.
      </p>
  `, ``);

  return sendEmail({
    to: email,
    subject: `Event Reminder: ${event.name}`,
    html: htmlContent
  });
}

module.exports = {
  sendConfirmationEmail,
  sendResetPasswordEmail,
  sendInviteEmail,
  sendInviteToEventEmail,
  sendReminderEmail
};