# Milestone 3 – Module 1 – Day 1: Multi-Channel Integration Documentation

## Overview
This document details the architecture, configuration, database design, API specification, and testing workflow for **Multi-Channel Integration** on the *AI-Based Multilingual Mass Communication & Public Awareness Management Platform*.

The platform supports dispatching approved campaigns simultaneously across five distinct communication channels:
1. **Email** (`EmailService`)
2. **SMS** (`SMSService`)
3. **WhatsApp** (`WhatsAppService`)
4. **Push Notification** (`PushNotificationService`)
5. **Web Broadcast** (`WebBroadcastService`)

---

## 1. Supported Communication Channels

| Channel | Service Class | Backend Technology | Default Status | Development Fallback |
|---|---|---|---|---|
| **Email** | `EmailService` | SMTP (`smtplib`) | Enabled (`Connected`) | Mock SMTP Dispatcher |
| **SMS** | `SMSService` | Telecom Gateway API (`requests`) | Enabled (`Connected`) | Mock Telecom Gateway |
| **WhatsApp** | `WhatsAppService` | Meta WhatsApp Cloud API (`v18.0`) | Disabled (`Not Configured`) | Safe Mock Provider |
| **Push Notification** | `PushNotificationService` | Firebase Cloud Messaging (FCM) | Enabled (`Connected`) | Mock FCM Broadcaster |
| **Web Broadcast** | `WebBroadcastService` | JanSamvad Portal Announcement | Enabled (`Connected`) | Live Portal Store & Banner |

---

## 2. Environment Variables Required

Create or update `backend/.env` with provider credentials as needed. All credentials are processed strictly on the backend and are **never** exposed to client browser applications.

```env
# Email SMTP Configuration
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=notifications@jansamvad.gov.in
SMTP_PASSWORD=your_smtp_app_password
SENDER_EMAIL=notifications@jansamvad.gov.in

# SMS Gateway Configuration
SMS_API_KEY=your_sms_provider_api_key
SMS_PROVIDER_URL=https://api.sms-provider.com/v1/send
SMS_SENDER_ID=JANSAMVAD

# WhatsApp Business API Configuration
WHATSAPP_TOKEN=your_meta_whatsapp_access_token
WHATSAPP_PHONE_ID=your_whatsapp_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_whatsapp_business_account_id

# Push Notification Configuration (FCM)
PUSH_SERVER_KEY=your_firebase_cloud_messaging_server_key
FCM_PROJECT_ID=jansamvad-awareness-platform
```

> **Note on Development / Mock Mode:** If external credentials are not set in `.env`, the system automatically enters **Safe Development / Mock Mode**. Channels log simulated deliveries without crashing or failing the application.

---

## 3. Database Schema Changes

Three new database models were introduced in `backend/app/models/channel.py`:

### `channel_configs`
- `id` (Integer, Primary Key)
- `channel_key` (String, Unique Index) -> `email`, `sms`, `whatsapp`, `push`, `web`
- `channel_name` (String) -> `Email`, `SMS`, `WhatsApp`, `Push Notification`, `Web Broadcast`
- `enabled` (Boolean, Default: True/False)
- `config_status` (String, Default: "Connected" / "Not Configured")
- `provider_info` (String)
- `updated_at` (String)

### `channel_delivery_logs`
- `id` (Integer, Primary Key)
- `campaign_id` (Integer, Foreign Key / Index)
- `channel` (String, Index)
- `recipient` (String)
- `status` (String) -> `sent` / `failed`
- `timestamp` (String)
- `details` (Text)
- `error_message` (Text)

### `web_broadcasts`
- `id` (Integer, Primary Key)
- `campaign_id` (Integer, Index)
- `title` (String)
- `message` (Text)
- `category` (String)
- `district` (String)
- `created_at` (String)
- `is_active` (Boolean)

---

## 4. API Endpoints Reference

### `GET /channels/config`
Retrieves configuration state, enable/disable status, and provider metadata for all channels.

### `PATCH /channels/config/{channel_key}`
Enables or disables a specific channel (Admin action).
```json
{
  "enabled": true,
  "config_status": "Connected"
}
```

### `POST /channels/test`
Performs connection health checks for selected channels without dispatching a campaign.
```json
{
  "channels": ["email", "sms", "push"]
}
```

### `POST /channels/send` & `POST /campaign/send-multi-channel`
Executes multi-channel campaign delivery across selected enabled channels.
```json
{
  "campaign_id": 1,
  "channels": ["email", "sms", "push", "web"]
}
```
**Sample Response:**
```json
{
  "campaign_id": 1,
  "campaign_title": "Dengue Awareness Notice",
  "overall_status": "success",
  "channels": {
    "email": { "status": "sent", "details": "Email dispatched via Mock SMTP..." },
    "sms": { "status": "sent", "details": "SMS message dispatched..." },
    "push": { "status": "sent", "details": "Push Notification broadcast..." },
    "web": { "status": "sent", "details": "Web Broadcast published..." }
  }
}
```

### `GET /channels/web-broadcasts`
Retrieves active portal web broadcast announcements for display on frontend dashboards.

---

## 5. Frontend Usage

1. **Broadcast Execution Center (`/broadcast`)**:
   - Select an approved campaign from the database.
   - Select multiple target communication channels using checkboxes.
   - Click **Test Selected Channels** to verify provider connectivity.
   - Click **Send Campaign** to execute multi-channel dispatch.
   - Validation Rule: Attempting to send without selecting any channel displays: `"Please select at least one communication channel."`
   - Real-time delivery terminal and Multi-Channel Delivery Summary Card display overall status (`Success`, `Partial Success`, `Failed`) and per-channel breakdown (`Email ✓ Sent`, `WhatsApp ✗ Failed`, etc.).

2. **Channel Settings (`/settings`)**:
   - Access the **Multi-Channel Config** tab to view channel provider details and toggle Enabled/Disabled switches.
   - Execute individual channel connection tests.

3. **Portal Web Broadcast Banner (`/dashboard`)**:
   - Authenticated users automatically view active Web Broadcast banners at the top of their command center with a dismiss option.

---

## 6. Testing & Verification

### Automated Backend Tests
Run the standard Python unittest suite:
```bash
cd backend
venv\Scripts\python.exe -m unittest app/tests/test_channels.py
```
*Result: 7 tests passed cleanly (0.19s).*

### Frontend Production Build
Validate React Vite compilation:
```bash
cd frontend
npm run build
```
*Result: Clean production bundle created in `dist/` with 0 errors.*
