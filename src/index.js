const express = require('express');
const { createTopics } = require('./config/kafka');
const { getRedisClient } = require('./config/redis');
const { startConsumer, stopConsumer } = require('./consumers/notificationConsumer');
const { connectProducer, disconnectProducer, sendNotification } = require('./producers/notificationProducer');
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notification-microservice', timestamp: new Date().toISOString() });
});

// Send notification via REST → Kafka
app.post('/notify', async (req, res) => {
  const { channel, ...payload } = req.body;

  if (!channel) {
    return res.status(400).json({ error: 'channel is required (email, sms, push, whatsapp)' });
  }

  try {
    await sendNotification(channel, payload);
    res.json({ success: true, message: `Notification queued on channel: ${channel}` });
  } catch (err) {
    console.error('[API] Error queuing notification:', err.message);
    res.status(500).json({ error: err.message });
  }
});

async function bootstrap() {
  try {
    console.log('[App] Starting Notification Microservice...');

    await getRedisClient();
    await createTopics();
    await connectProducer();
    await startConsumer();

    app.listen(PORT, () => {
      console.log(`[App] HTTP server listening on port ${PORT}`);
      console.log('[App] Notification Microservice is ready.');
    });
  } catch (err) {
    console.error('[App] Bootstrap failed:', err);
    process.exit(1);
  }
}

async function shutdown() {
  console.log('[App] Shutting down gracefully...');
  await stopConsumer();
  await disconnectProducer();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

bootstrap();
