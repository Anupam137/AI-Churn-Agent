require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

function getEmailContent(churnRisk, userData, recommendation) {
  const templates = {
    Low: {
      subject: `Hi ${userData.name}, we miss you!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #22c55e;">Hello ${userData.name}!</h2>
          <p>We noticed you've been active on your <strong>${userData.plan_type}</strong> plan, and we wanted to reach out and say hello!</p>
          <p>Your subscription renews on <strong>${userData.subscription_renewal_date}</strong>.</p>
          <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Quick Check-in:</strong></p>
            <p style="margin: 10px 0 0 0;">${recommendation}</p>
          </div>
          <p>Is there anything we can help you with? We're always here to support you!</p>
          <p style="margin-top: 30px;">Best regards,<br>Your Support Team</p>
        </div>
      `
    },
    Medium: {
      subject: `${userData.name}, discover what you've been missing!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f59e0b;">Hey ${userData.name},</h2>
          <p>We noticed you haven't been as active lately on your <strong>${userData.plan_type}</strong> plan. We'd love to help you get the most out of your subscription!</p>
          <p>Your subscription renews on <strong>${userData.subscription_renewal_date}</strong>.</p>
          <div style="background-color: #fffbeb; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Personalized Recommendation:</strong></p>
            <p style="margin: 10px 0 0 0;">${recommendation}</p>
          </div>
          <div style="background-color: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1e40af;">Here's what you might have missed:</h3>
            <ul style="margin-bottom: 0;">
              <li>New features and updates in your dashboard</li>
              <li>Exclusive tips to maximize your plan benefits</li>
              <li>Community insights from other active users</li>
            </ul>
          </div>
          <p><a href="#" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 10px;">Explore New Features</a></p>
          <p style="margin-top: 30px;">Best regards,<br>Your Support Team</p>
        </div>
      `
    },
    High: {
      subject: `${userData.name}, we have a special offer just for you!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ef4444;">Don't Go, ${userData.name}!</h2>
          <p>We noticed you haven't been active recently, and your <strong>${userData.plan_type}</strong> subscription is set to renew on <strong>${userData.subscription_renewal_date}</strong>.</p>
          <p>We'd hate to see you go! Your feedback matters to us, and we want to make things right.</p>
          <div style="background-color: #fef2f2; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Our Recommendation:</strong></p>
            <p style="margin: 10px 0 0 0;">${recommendation}</p>
          </div>
          <div style="background-color: #dcfce7; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #22c55e;">
            <h3 style="margin-top: 0; color: #15803d;">Exclusive Offer - Just For You!</h3>
            <p style="font-size: 24px; font-weight: bold; color: #15803d; margin: 10px 0;">20% OFF</p>
            <p style="margin-bottom: 0;">Your next renewal when you stay with us!</p>
          </div>
          <p style="text-align: center;"><a href="#" style="display: inline-block; background-color: #22c55e; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">Claim Your Discount</a></p>
          <p style="margin-top: 30px;">We value you as a customer and would love to hear from you. If there's anything we can do to improve your experience, please let us know.</p>
          <p style="margin-top: 30px;">Best regards,<br>Your Support Team</p>
        </div>
      `
    }
  };

  return templates[churnRisk] || templates.Medium;
}

async function sendChurnEmail(userData, churnRisk, recommendation) {
  try {
    const emailContent = getEmailContent(churnRisk, userData, recommendation);

    const mailOptions = {
      from: `"Churn Prevention Team" <${process.env.SMTP_USER}>`,
      to: userData.email,
      subject: emailContent.subject,
      html: emailContent.html
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`Email sent to ${userData.email}: ${info.messageId}`);
    return {
      success: true,
      messageId: info.messageId,
      email: userData.email
    };

  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error.message,
      email: userData.email
    };
  }
}

async function verifyEmailConfig() {
  try {
    await transporter.verify();
    console.log('SMTP server is ready to send emails');
    return true;
  } catch (error) {
    console.error('SMTP configuration error:', error.message);
    return false;
  }
}

module.exports = {
  sendChurnEmail,
  verifyEmailConfig
};
