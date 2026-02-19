const { consumer, TOPICS } = require('../config/kafka');
const { processEmailNotification } = require('../processors/emailProcessor');
const { processSmsNotification } = require('../processors/smsProcessor');
const { processPushNotification } = require('../processors/pushProcessor');
const { processWhatsappNotification } = require('../processors/whatsappProcessor');
require('dotenv').config();

const processorMap = {
  [TOPICS.EMAIL]: processEmailNotification,
  [TOPICS.SMS]: processSmsNotification,
  [TOPICS.PUSH]: processPushNotification,
  [TOPICS.WHATSAPP]: processWhatsappNotification,
};

async function startConsumer() {
  await consumer.connect();
  console.log('[Consumer] Connected to Kafka');

  await consumer.subscribe({
    topics: Object.values(TOPICS),
    fromBeginning: false,
  });

  console.log('[Consumer] Subscribed to topics:', Object.values(TOPICS).join(', '));

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const rawValue = message.value?.toString();
      if (!rawValue) return;

      let payload;
      try {
        payload = JSON.parse(rawValue);
      } catch {
        console.error('[Consumer] Invalid JSON in message:', rawValue);
        return;
      }

      console.log(`[Consumer] Received | topic: ${topic} | partition: ${partition} | notificationId: ${payload.notificationId}`);

      const processor = processorMap[topic];
      if (!processor) {
        console.error(`[Consumer] No processor found for topic: ${topic}`);
        return;
      }

      const result = await processor(payload);
      console.log(`[Consumer] Processed | notificationId: ${payload.notificationId} | result:`, result);
    },
  });
}

async function stopConsumer() {
  await consumer.disconnect();
  console.log('[Consumer] Disconnected from Kafka');
}

if (require.main === module) {
  startConsumer().catch((err) => {
    console.error('[Consumer] Fatal error:', err);
    process.exit(1);
  });

  process.on('SIGTERM', stopConsumer);
  process.on('SIGINT', stopConsumer);
}

module.exports = { startConsumer, stopConsumer };
