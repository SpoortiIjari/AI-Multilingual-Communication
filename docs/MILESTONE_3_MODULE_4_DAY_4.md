# Milestone 3 – Module 4 – Day 4: Feedback & Sentiment Analysis Dashboard Documentation

## Overview
This document details the architecture, database schema, AI/NLP sentiment classification engine, analytics endpoints, and test procedures for **Feedback & Sentiment Analysis Dashboard** on the *AI-Based Multilingual Mass Communication & Public Awareness Management Platform*.

The system captures audience feedback from forms, SMS/Email/WhatsApp replies, and comments, performs automated AI sentiment classification (`Positive`, `Neutral`, `Negative`), and visualizes actionable insights via interactive dashboards.

---

## 1. Feedback & Sentiment Flow Workflow

```
Collect Feedback (Forms, Replies, Comments)
      ↓
AI/NLP Sentiment Engine (Gemini AI API + Heuristic Fallback)
      ↓
Positive | Neutral | Negative Classification + Confidence Score & Topic Extraction
      ↓
Database Persistence (Feedback Record with Channel, Language, Location, Sentiment)
      ↓
Dashboard Telemetry Aggregation (Top Cards + Donut Chart + Engagement Trend Line Chart)
      ↓
Drill-Down Analytics (Filtered by Channel, Language, Location, Campaign)
      ↓
Stakeholder PDF & CSV Report Exporter
```

---

## 2. Key Module Features

### Feedback Capture & Processing
- Captures feedback submitted via forms, survey replies, direct channel responses, or citizen feedback portals.
- Tracks `campaign_id`, `campaign_title`, `channel`, `language`, `location`, `rating`, and raw comment text.

### AI-Powered Sentiment Analysis (AI/NLP)
- Analyzes incoming feedback text using Google Gemini API (`gemini-2.5-flash` / `gemini-1.5-flash`).
- Classifies each entry into:
  - **Positive**: Compliments, appreciation, helpful notifications (Green badge).
  - **Neutral**: Queries, general inquiries, status updates (Yellow badge).
  - **Negative**: Complaints, errors, delayed responses, issues (Red badge).
- Extracts sentiment confidence scores (-1.0 to +1.0) and key topic tags.

### Dashboard Insights & Visualizations
- **Top Summary Cards**: Total Sent, Delivered, Open Rate, CTR.
- **Sentiment Overview (Donut Chart)**: Visual breakdown of Positive (65%), Neutral (25%), and Negative (10%) feedback.
- **Engagement Trend (Line Chart)**: Multi-line time-series tracking sentiment changes and audience interaction over time.

### Drill-Down Analytics & Exporter
- Interactive filters by Campaign, Channel (`email`, `sms`, `whatsapp`, `push`, `web`), Language (`English`, `Hindi`, `Kannada`, etc.), and Location/District (`Bengaluru`, `Mysuru`, `Hubballi`, `All`).
- Stakeholder report exporter with downloadable PDF and CSV datasets.

---

## 3. Database Schema

Enhanced model in `backend/app/models/feedback.py`:

### `feedback`
- `id` (Integer, Primary Key)
- `campaign_id` (Integer, Nullable, Index)
- `campaign_title` (String, Nullable)
- `audience_id` (Integer, Nullable)
- `rating` (Integer, Nullable 1-5)
- `comment` (Text)
- `sentiment` (String, Index) -> `Positive`, `Neutral`, `Negative`
- `sentiment_score` (Float, Default 0.0) -> Score scale (-1.0 to 1.0)
- `channel` (String, Default "web") -> `email`, `sms`, `whatsapp`, `push`, `web`, `form`
- `language` (String, Default "English") -> `English`, `Hindi`, `Kannada`, `Tamil`, `Telugu`, etc.
- `location` (String, Default "All") -> `Bengaluru`, `Mysuru`, `Hubballi`, `All`
- `category_tag` (String, Nullable)
- `created_at` (DateTime, Default UTC)

---

## 4. API Endpoints Reference

### `POST /feedback/`
Submits feedback and automatically runs AI sentiment analysis.
- **Payload**:
```json
{
  "campaign_id": 1,
  "comment": "The emergency alert arrived quickly and kept us safe!",
  "rating": 5,
  "channel": "whatsapp",
  "language": "English",
  "location": "Bengaluru"
}
```

### `GET /feedback/`
Lists feedback entries with optional filtering (`campaign_id`, `sentiment`, `channel`, `language`, `location`, `search`).

### `GET /feedback/analytics`
Retrieves aggregated sentiment overview, donut metrics, trend time-series, and drill-down breakdowns.

### `POST /feedback/reanalyze`
Triggers bulk AI re-classification of existing database feedback entries.

---

## 5. Testing & Verification

### Automated Backend Tests
```bash
cd backend
venv\Scripts\python.exe -m unittest app/tests/test_feedback.py
```

### Frontend Production Build
```bash
cd frontend
npm run build
```
