const { Kafka } = require('kafkajs');
require('dotenv').config();

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'notification-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  retry: {
    initialRetryTime: 100,
    retries: 8,
  },
});

const producer = kafka.producer();
const consumer = kafka.consumer({
  groupId: process.env.KAFKA_GROUP_ID || 'notification-group',
});

const TOPICS = {
  EMAIL: process.env.TOPIC_EMAIL || 'notification.email',
  SMS: process.env.TOPIC_SMS || 'notification.sms',
  PUSH: process.env.TOPIC_PUSH || 'notification.push',
  WHATSAPP: process.env.TOPIC_WHATSAPP || 'notification.whatsapp',
};

const admin = kafka.admin();

async function createTopics() {
  await admin.connect();
  await admin.createTopics({
    waitForLeaders: true,
    topics: Object.values(TOPICS).map((topic) => ({
      topic,
      numPartitions: 3,
      replicationFactor: 1,
    })),
  });
  await admin.disconnect();
  console.log('[Kafka] Topics ensured:', Object.values(TOPICS).join(', '));
}

module.exports = { kafka, producer, consumer, TOPICS, createTopics };
