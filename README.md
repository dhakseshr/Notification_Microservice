Name: R Dhaksesh

# Notification Microservice

A scalable, decoupled notification microservice built with **Kafka**, **Node.js**, **Redis**, and **NodeMailer** supporting multi-channel delivery.

## Architecture

```
REST API / Internal Service
        │
        ▼
  Kafka Producer
        │
  ┌─────┴──────────────────────┐
  │  Kafka Topics              │
  │  ├── notification.email    │
  │  ├── notification.sms      │
  │  ├── notification.push     │
  │  └── notification.whatsapp │
  └─────┬──────────────────────┘
        │
  Kafka Consumer
        │
  ┌─────▼──────────────────────────────────┐
  │  Modular Processors                    │
  │  ├── emailProcessor    → NodeMailer    │
  │  ├── smsProcessor      → Twilio/SNS   │
  │  ├── pushProcessor     → FCM/APNs     │
  │  └── whatsappProcessor → Meta API     │
  └────────────────────────────────────────┘
        │
  Redis Cache (user channel data)
```

## Features

- **Kafka** for fast, decoupled, async notification delivery
- **Modular processors** — each channel (email, SMS, push, WhatsApp) is independently pluggable
- **Redis cache** for user channel data (email, phone, FCM token) — reduces DB load significantly
- **Email live** via NodeMailer (SMTP/Gmail)
- **SMS / Push / WhatsApp** — stub processors ready for provider integration (Twilio, Firebase, Meta API)
- **REST API** to trigger notifications programmatically

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose

### 1. Start Infrastructure

```bash
docker-compose up -d
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your SMTP credentials
```

### 4. Start the Service

```bash
npm start
```

### 5. Send a Notification

```bash
curl -X POST http://localhost:3000/notify \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "email",
    "userId": "user-001",
    "subject": "Hello!",
    "html": "<p>Your notification is working!</p>"
  }'
```

## API

### `POST /notify`

| Field     | Type   | Required | Description                              |
|-----------|--------|----------|------------------------------------------|
| `channel` | string | Yes      | `email`, `sms`, `push`, `whatsapp`      |
| `userId`  | string | No*      | Resolves channel address from Redis/DB  |
| `to`/`phone`/`token` | string | No* | Direct address override        |
| `subject` | string | No       | Email subject                            |
| `html`    | string | No       | Email HTML body                          |
| `message` | string | No       | SMS / WhatsApp message body              |
| `title`   | string | No       | Push notification title                  |
| `body`    | string | No       | Push notification body                   |

*Either `userId` or a direct address must be provided.

### `GET /health`

Returns service health status.

## Channel Processors

| Channel   | Status | Provider         |
|-----------|--------|------------------|
| Email     | Live   | NodeMailer/SMTP  |
| SMS       | Stub   | Twilio / AWS SNS |
| Push      | Stub   | Firebase FCM     |
| WhatsApp  | Stub   | Meta Cloud API   |

## Redis Caching

User channel data (email, phone, FCM token) is cached with a configurable TTL (default: 1 hour). Cache key: `user:channel:<userId>`.

## Tech Stack

- **Node.js** — Runtime
- **KafkaJS** — Kafka client
- **Redis (ioredis)** — Caching layer
- **NodeMailer** — Email delivery
- **Express** — REST API
- **Docker Compose** — Local infrastructure
