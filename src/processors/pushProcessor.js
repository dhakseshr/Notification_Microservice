const { getUserChannelData } = require('../services/userChannelService');

// Pluggable Push processor — integrate Firebase FCM / APNs here
async function processPushNotification(payload) {
  const { userId, title, body, data, token } = payload;

  let fcmToken = token;

  if (!fcmToken && userId) {
    const channelData = await getUserChannelData(userId);
    if (!channelData || !channelData.fcmToken) {
      console.error(`[Push] No FCM token found for user ${userId}`);
      return { success: false, error: 'No FCM token found' };
    }
    fcmToken = channelData.fcmToken;
  }

  if (!fcmToken) {
    return { success: false, error: 'No FCM token provided' };
  }

  // TODO: Integrate Firebase Admin SDK for actual push delivery
  console.log(`[Push] [STUB] Would send to token ${fcmToken}: title="${title}", body="${body}"`);
  return { success: true, stub: true, fcmToken };
}

module.exports = { processPushNotification };
