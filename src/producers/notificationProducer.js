const { producer, TOPICS } = require('../config/kafka');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

async function connectProducer() {
  await producer.connect();
  console.log('[Producer] Connected to Kafka');
}

async function disconnectProducer() {
  await producer.disconnect();
  console.log('[Producer] Disconnected from Kafka');
}

async function sendNotification(channel, payload) {
  const topicMap = {
    email: TOPICS.EMAIL,
    sms: TOPICS.SMS,
    push: TOPICS.PUSH,
    whatsapp: TOPICS.WHATSAPP,
  };

  const topic = topicMap[channel.toLowerCase()];
  if (!topic) throw new Error(`Unknown channel: ${channel}`);

  const message = {
    key: payload.userId || uuidv4(),
    value: JSON.stringify({
      ...payload,
      notificationId: uuidv4(),
      timestamp: new Date().toISOString(),
      channel,
    }),
  };

  await producer.send({ topic, messages: [message] });
  console.log(`[Producer] Sent ${channel} notification | topic: ${topic} | userId: ${payload.userId}`);
}

// Demo: send sample notifications when run directly
if (require.main === module) {
  (async () => {
    await connectProducer();

    await sendNotification('email', {
      userId: 'user-001',
      subject: 'Welcome to our Platform!',
      html: '<h1>Welcome!</h1><p>Thanks for joining us.</p>',
      text: 'Welcome! Thanks for joining us.',
    });

    await sendNotification('sms', {
      userId: 'user-002',
      message: 'Your OTP is 482910. Valid for 5 minutes.',
    });

    await sendNotification('push', {
      userId: 'user-001',
      title: 'New Message',
      body: 'You have a new message from Bob.',
      data: { type: 'chat', senderId: 'user-002' },
    });

    await sendNotification('whatsapp', {
      userId: 'user-002',
      message: 'Your order #12345 has been shipped!',
    });

    await disconnectProducer();
  })();
}

module.exports = { connectProducer, disconnectProducer, sendNotification };
