const { createClient } = require('redis');
require('dotenv').config();

let redisClient = null;

async function getRedisClient() {
  if (redisClient && redisClient.isOpen) return redisClient;

  redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
    },
    password: process.env.REDIS_PASSWORD || undefined,
  });

  redisClient.on('error', (err) => console.error('[Redis] Error:', err));
  redisClient.on('connect', () => console.log('[Redis] Connected'));

  await redisClient.connect();
  return redisClient;
}

async function cacheGet(key) {
  const client = await getRedisClient();
  const data = await client.get(key);
  return data ? JSON.parse(data) : null;
}

async function cacheSet(key, value, ttlSeconds) {
  const client = await getRedisClient();
  const ttl = ttlSeconds || parseInt(process.env.REDIS_TTL) || 3600;
  await client.setEx(key, ttl, JSON.stringify(value));
}

async function cacheDel(key) {
  const client = await getRedisClient();
  await client.del(key);
}

module.exports = { getRedisClient, cacheGet, cacheSet, cacheDel };
