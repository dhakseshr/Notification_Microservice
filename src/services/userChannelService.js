const { cacheGet, cacheSet } = require('../config/redis');

const CACHE_PREFIX = 'user:channel:';
const CACHE_TTL = 3600;

// Simulated DB — replace with actual DB calls
const mockUserDB = {
  'user-001': { email: 'alice@example.com', phone: '+911234567890', fcmToken: 'fcm-token-alice', whatsapp: '+911234567890' },
  'user-002': { email: 'bob@example.com', phone: '+910987654321', fcmToken: 'fcm-token-bob', whatsapp: '+910987654321' },
};

async function getUserChannelData(userId) {
  const cacheKey = `${CACHE_PREFIX}${userId}`;

  const cached = await cacheGet(cacheKey);
  if (cached) {
    console.log(`[Cache HIT] User channel data for ${userId}`);
    return cached;
  }

  console.log(`[Cache MISS] Fetching user channel data for ${userId} from DB`);
  const data = mockUserDB[userId] || null;

  if (data) {
    await cacheSet(cacheKey, data, CACHE_TTL);
  }

  return data;
}

async function invalidateUserCache(userId) {
  const { cacheDel } = require('../config/redis');
  await cacheDel(`${CACHE_PREFIX}${userId}`);
  console.log(`[Cache] Invalidated cache for user ${userId}`);
}

module.exports = { getUserChannelData, invalidateUserCache };
