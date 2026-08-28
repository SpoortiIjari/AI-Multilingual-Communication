# Milestone 3 – Module 2 – Day 2: Campaign Scheduling & Automated Delivery Documentation

## Overview
This document details the architecture, database schema, background worker engine, API specification, timezone handling, and test procedures for **Campaign Scheduling & Automated Delivery** on the *AI-Based Multilingual Mass Communication & Public Awareness Management Platform*.

The system allows administrators to schedule campaigns for automatic multi-channel dispatch at specified dates, times, timezones, target audiences, frequencies, and priorities.

---

## 1. Required Scheduling Workflow

```
Create Campaign
      ↓
Choose Date & Time (Normalized to UTC)
      ↓
Select Audience Target
      ↓
Select Communication Channels
      ↓
Set Frequency & Priority
      ↓
Schedule Campaign (DB Status: 'scheduled')
      ↓
Automated Background Worker Detects Due Schedule
      ↓
Atomic DB Lock (Status: 'processing' -> Duplicate Prevention)
      ↓
Compliance & Approval Verification Check
      ↓
Dispatch via Day 1 Multi-Channel Engine
      ↓
Recurrence Calculation (if Daily/Weekly/Monthly)
      ↓
Delivery Results Logged (Status: 'sent' / 'partially_sent' / 'failed')
```

---

## 2. Key Engine Features

### Timezone Normalization
- Users select local execution date and time in their preferred timezone (default `Asia/Kolkata` IST +05:30).
- The system normalizes the timestamp into UTC ISO format (`YYYY-MM-DD HH:MM:SS`) for unambiguous comparisons across regions.

### Duplicate Execution Prevention Lock
- When the automated scheduler thread runs every 10 seconds, it locates due campaigns.
- It executes an atomic check-and-update (`status == "scheduled"` -> `status = "processing"`) before invoking delivery services.
- If a row cannot be locked, execution is aborted, guaranteeing **zero duplicate delivery attempts**.

### Compliance & Approval Guard
- Prior to delivery, the engine verifies that the underlying campaign is valid and has been approved.
- Unapproved or `Draft` campaigns are blocked from automated sending and assigned status `blocked` with reason `"Campaign has not been approved for delivery."`

### Priority Queue Sorting
- Due campaigns are executed in strict priority order:
  1. `Critical`
  2. `High`
  3. `Normal`
  4. `Low`
  Followed by scheduled timestamp ascending.

### Recurring Schedule Support
- Frequencies supported: `One Time`, `Daily`, `Weekly`, `Monthly`.
- For recurring schedules, the engine computes `next_execution_time` after delivery and resets status back to `scheduled`.

---

## 3. Database Schema Changes

A new model was introduced in `backend/app/models/schedule.py`:

### `campaign_schedules`
- `id` (Integer, Primary Key)
- `campaign_id` (Integer, Index)
- `campaign_name` (String)
- `scheduled_at_utc` (String, Index) -> UTC timestamp
- `scheduled_date` (String) -> `YYYY-MM-DD`
- `scheduled_time` (String) -> `HH:MM`
- `timezone` (String) -> Default `Asia/Kolkata`
- `frequency` (String) -> `One Time`, `Daily`, `Weekly`, `Monthly`
- `audience_id` (Integer, Nullable)
- `audience_type` (String) -> `all`, `group`, `location`, `language`
- `audience_target` (String, Nullable)
- `channels` (Text) -> Stored JSON array e.g. `["email", "sms", "push"]`
- `priority` (String) -> `Low`, `Normal`, `High`, `Critical`
- `status` (String, Index) -> `scheduled`, `processing`, `sent`, `partially_sent`, `failed`, `cancelled`, `blocked`
- `created_by` (String)
- `created_at` (String)
- `updated_at` (String)
- `last_execution_time` (String, Nullable)
- `next_execution_time` (String, Nullable)
- `error_message` (Text, Nullable)

---

## 4. API Endpoints Reference

### `POST /schedules/`
Registers a new campaign schedule.
```json
{
  "campaign_id": 1,
  "scheduled_date": "2026-08-22",
  "scheduled_time": "10:00",
  "timezone": "Asia/Kolkata",
  "frequency": "One Time",
  "audience_type": "all",
  "channels": ["email", "sms", "push", "web"],
  "priority": "High"
}
```

### `GET /schedules/`
Retrieves all registered campaign schedules.

### `GET /schedules/{id}`
Retrieves details for a specific schedule.

### `PUT /schedules/{id}`
Modifies date, time, timezone, channels, or priority of a schedule (only allowed if not `processing` or `sent`).

### `POST /schedules/{id}/cancel`
Cancels a scheduled campaign (sets status to `cancelled`).

### `DELETE /schedules/{id}`
Deletes a schedule record.

### `POST /schedules/{id}/execute`
Triggers immediate manual delivery execution for a schedule.

---

## 5. Frontend UI

1. **Broadcast & Scheduling Center (`/broadcast` & `/schedule`)**:
   - Tab 1: **Instant Broadcast** (Day 1 multi-channel dispatch).
   - Tab 2: **Schedule Campaign & Automated Delivery**:
     - Form: Campaign selector, Date picker, Time picker, Timezone selector (`Asia/Kolkata`), Frequency dropdown, Audience target selector, Channels checkboxes, Priority dropdown, `[ Schedule Campaign ]` button.
     - Form Validation: Validates required campaign, date, time, audience, channel selection, and future date requirement for One-Time campaigns.
     - Scheduled Campaigns Table: Displays scheduled entries with live status badges (`🟢 Scheduled`, `🔵 Processing`, `🟢 Sent`, `🟡 Partially Sent`, `🔴 Failed`, `⚫ Cancelled`, `⛔ Blocked`) and action controls (`[ Run ]`, `[ Cancel ]`, `[ Delete ]`).

---

## 6. Testing & Verification

### Automated Backend Tests
Run the standard Python unittest suite:
```bash
cd backend
venv\Scripts\python.exe -m unittest app/tests/test_schedules.py
```
*Result: 8 tests passed cleanly (0.28s).*

### Frontend Production Build
Validate React Vite compilation:
```bash
cd frontend
npm run build
```
*Result: Clean production bundle created in `dist/` with 0 errors.*
