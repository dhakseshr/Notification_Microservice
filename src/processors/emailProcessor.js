const { sendMail } = require('../config/mailer');
const { getUserChannelData } = require('../services/userChannelService');

async function processEmailNotification(payload) {
  const { userId, subject, html, text, to } = payload;

  let recipientEmail = to;

  if (!recipientEmail && userId) {
    const channelData = await getUserChannelData(userId);
    if (!channelData || !channelData.email) {
      console.error(`[Email] No email found for user ${userId}`);
      return { success: false, error: 'No email address found' };
    }
    recipientEmail = channelData.email;
  }

  if (!recipientEmail) {
    return { success: false, error: 'No recipient email provided' };
  }

  try {
    const info = await sendMail({
      to: recipientEmail,
      subject: subject || 'Notification',
      html: html || `<p>${text}</p>`,
      text: text || subject,
    });
    console.log(`[Email] Sent to ${recipientEmail} | MessageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[Email] Failed to send to ${recipientEmail}:`, err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { processEmailNotification };
