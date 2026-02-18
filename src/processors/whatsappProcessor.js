const { getUserChannelData } = require('../services/userChannelService');

// Pluggable WhatsApp processor — integrate Twilio WhatsApp / Meta Cloud API here
async function processWhatsappNotification(payload) {
  const { userId, message, to } = payload;

  let whatsapp = to;

  if (!whatsapp && userId) {
    const channelData = await getUserChannelData(userId);
    if (!channelData || !channelData.whatsapp) {
      console.error(`[WhatsApp] No number found for user ${userId}`);
      return { success: false, error: 'No WhatsApp number found' };
    }
    whatsapp = channelData.whatsapp;
  }

  if (!whatsapp) {
    return { success: false, error: 'No recipient WhatsApp number provided' };
  }

  // TODO: Integrate Meta Cloud API / Twilio WhatsApp
  console.log(`[WhatsApp] [STUB] Would send to ${whatsapp}: "${message}"`);
  return { success: true, stub: true, whatsapp };
}

module.exports = { processWhatsappNotification };
