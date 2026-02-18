const { getUserChannelData } = require('../services/userChannelService');

// Pluggable SMS processor — integrate Twilio / AWS SNS / Fast2SMS here
async function processSmsNotification(payload) {
  const { userId, message, to } = payload;

  let phone = to;

  if (!phone && userId) {
    const channelData = await getUserChannelData(userId);
    if (!channelData || !channelData.phone) {
      console.error(`[SMS] No phone found for user ${userId}`);
      return { success: false, error: 'No phone number found' };
    }
    phone = channelData.phone;
  }

  if (!phone) {
    return { success: false, error: 'No recipient phone provided' };
  }

  // TODO: Integrate SMS provider (Twilio, AWS SNS, Fast2SMS)
  console.log(`[SMS] [STUB] Would send to ${phone}: "${message}"`);
  return { success: true, stub: true, phone };
}

module.exports = { processSmsNotification };
