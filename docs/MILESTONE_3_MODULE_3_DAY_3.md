# Milestone 3 – Module 3 – Day 3: Delivery Tracking & Engagement Monitoring Documentation

## Overview
This document details the architecture, database schema, tracking engine, retry mechanism, API specification, and test procedures for **Delivery Tracking & Engagement Monitoring** on the *AI-Based Multilingual Mass Communication & Public Awareness Management Platform*.

The system allows administrators to track real-time message delivery statuses (Delivered, Failed, Pending, Retrying) and measure audience engagement (Open Rate, Click-Through Rate, Responses, Participation) across multi-channel communication dispatches.

---

## 1. Delivery Tracking & Engagement Workflow

```
Message Sent
      ↓
Delivery Processing (Channel Provider Dispatch)
      ↓
Status Update (Logged in ChannelDeliveryLog: Delivered / Failed / Pending)
      ↓
Tracking Telemetry Aggregation (Counts & Percentage Calculations)
      ↓
Engagement Tracking (Webhook / Interactive Event Triggers: Open / Click / Response / Participate)
      ↓
Automatic & Manual Retry Engine (For Failed Messages -> Status 'Retrying' -> 'Delivered')
      ↓
Real-Time Tracking & Monitoring Dashboard UI
```

---

## 2. Key Module Features

### Delivery Status Telemetry
- **Delivered**: Messages successfully accepted by provider gateways and delivered to recipient endpoints.
- **Failed**: Messages that encountered gateway timeouts, invalid phone/email addresses, or provider errors.
- **Pending**: Messages queued or currently in-flight awaiting provider callback.
- **Retrying**: Failed messages undergoing automated or admin-triggered retry attempts.
- Calculated live as both exact absolute counts and normalized percentages (`(count / total) * 100`).

### Engagement Metrics System
- **Open Rate**: Tracks recipients who opened/read the message notification.
- **Click-Through Rate (CTR)**: Tracks recipients who clicked embedded campaign links or action URLs.
- **Responses**: Tracks direct text/in-app responses received from target recipients.
- **Participation**: Tracks recipient completion of polls, surveys, or public action forms linked to campaigns.

### Automatic & Manual Retry Engine
- Failed delivery logs can be retried individually or in batch.
- Each retry attempt increments `retry_count`.
- Execution status transitions atomically from `Failed` $\rightarrow$ `Retrying` $\rightarrow$ `Delivered` (or `Failed` if retry attempts reach `max_retries`).

### Detailed Audit & Delivery Logs
- Comprehensive database logs containing: Campaign ID, Channel, Recipient, Delivery Status, Engagement Flags (Opened, Clicked, Responded, Participated), Retry Count, Timestamps, and Failure Details.
- Supports search, filtering by channel and status, manual retry controls, and interactive event simulation.

---

## 3. Database Schema

Enhanced model in `backend/app/models/channel.py`:

### `channel_delivery_logs`
- `id` (Integer, Primary Key)
- `campaign_id` (Integer, Index)
- `channel` (String, Index) e.g., `email`, `sms`, `whatsapp`, `push`, `web`
- `recipient` (String, Nullable)
- `status` (String, Index) -> `Delivered`, `Failed`, `Pending`, `Retrying`
- `retry_count` (Integer, Default 0)
- `max_retries` (Integer, Default 3)
- `opened` (Boolean, Default False)
- `clicked` (Boolean, Default False)
- `responded` (Boolean, Default False)
- `participated` (Boolean, Default False)
- `timestamp` (String) -> `YYYY-MM-DD HH:MM:SS`
- `updated_at` (String, Nullable)
- `details` (Text, Nullable)
- `error_message` (Text, Nullable)

---

## 4. API Endpoints Reference

### `GET /tracking/metrics`
Retrieves aggregated delivery status counts, engagement metrics, and calculated percentages.
- **Query Params**: `campaign_id` (optional)
- **Response**:
```json
{
  "status": "success",
  "data": {
    "total_messages": 10000,
    "delivery_status": {
      "delivered": { "count": 9500, "percentage": 95.0 },
      "failed": { "count": 300, "percentage": 3.0 },
      "pending": { "count": 150, "percentage": 1.5 },
      "retrying": { "count": 50, "percentage": 0.5 }
    },
    "engagement_metrics": {
      "open_rate": { "count": 8500, "percentage": 85.0 },
      "click_through_rate": { "count": 3200, "percentage": 32.0 },
      "responses": { "count": 1100, "percentage": 11.0 },
      "participation": { "count": 700, "percentage": 7.0 }
    }
  }
}
```

### `GET /tracking/logs`
Retrieves paginated and filtered delivery & audit logs.
- **Query Params**: `campaign_id`, `status`, `channel`, `search`, `limit`, `offset`

### `POST /tracking/retry/{log_id}`
Triggers retry for a specific failed delivery log.

### `POST /tracking/retry-all-failed`
Triggers batch retry for all failed delivery logs.

### `POST /tracking/simulate-event`
Simulates an engagement event (`open`, `click`, `response`, `participate`) on a delivery log for testing.

---

## 5. Testing & Verification

### Automated Backend Tests
```bash
cd backend
python -m unittest app/tests/test_tracking.py
```

### Frontend Production Build
```bash
cd frontend
npm run build
```
