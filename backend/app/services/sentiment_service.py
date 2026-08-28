import os
import json
import re
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from google import genai
from dotenv import load_dotenv

from app.models.feedback import Feedback
from app.models.campaign import Campaign

load_dotenv()

# Initialize Gemini Client if API key is present
gemini_client = None
if os.getenv("GEMINI_API_KEY"):
    try:
        gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    except Exception as e:
        print(f"[Sentiment Engine] Gemini initialization warning: {e}")


def analyze_sentiment_rule_based(comment: str) -> Dict[str, Any]:
    """Heuristic fallback sentiment classifier."""
    text = comment.lower()

    positive_keywords = [
        "great", "excellent", "thank", "helpful", "good", "awesome",
        "saved", "clear", "appreciated", "best", "perfect", "timely",
        "love", "easy", "useful", "prompt", "well", "kudos", "brilliant"
    ]
    negative_keywords = [
        "bad", "delay", "delayed", "failed", "error", "poor", "unclear",
        "wrong", "issue", "worst", "broken", "terrible", "late", "horrible",
        "complaint", "disappointed", "problem", "spam", "glitch"
    ]

    pos_score = sum(1 for w in positive_keywords if re.search(r'\b' + re.escape(w) + r'\b', text))
    neg_score = sum(1 for w in negative_keywords if re.search(r'\b' + re.escape(w) + r'\b', text))

    if pos_score > neg_score:
        sentiment = "Positive"
        score = min(0.5 + (pos_score * 0.2), 0.95)
        category = "Appreciation & Clarity"
    elif neg_score > pos_score:
        sentiment = "Negative"
        score = max(-0.5 - (neg_score * 0.2), -0.95)
        category = "Service Issue & Complaint"
    else:
        sentiment = "Neutral"
        score = 0.0
        category = "General Query / Feedback"

    return {
        "sentiment": sentiment,
        "sentiment_score": round(score, 2),
        "category_tag": category
    }


def analyze_sentiment(comment: str) -> Dict[str, Any]:
    """Analyze comment text using Gemini AI API with rule-based fallback."""
    if not comment or not comment.strip():
        return {"sentiment": "Neutral", "sentiment_score": 0.0, "category_tag": "General"}

    if gemini_client:
        try:
            prompt = f"""You are an AI sentiment analysis model for a public communication platform.
Analyze the following user feedback comment:
"{comment}"

Respond ONLY with a valid JSON object strictly formatted as:
{{
  "sentiment": "Positive" or "Neutral" or "Negative",
  "sentiment_score": float between -1.0 and 1.0,
  "category_tag": "short category name e.g. Appreciation, Delay Issue, Information Query, Technical Error"
}}"""

            response = gemini_client.models.generate_content(
                model="gemini-3.6-flash",
                contents=prompt
            )

            if response and response.text:
                cleaned_text = response.text.strip()
                if cleaned_text.startswith("```json"):
                    cleaned_text = cleaned_text[7:]
                if cleaned_text.endswith("```"):
                    cleaned_text = cleaned_text[:-3]
                cleaned_text = cleaned_text.strip()

                parsed = json.loads(cleaned_text)
                sent = parsed.get("sentiment", "Neutral")
                if sent not in ["Positive", "Neutral", "Negative"]:
                    sent = "Neutral"

                return {
                    "sentiment": sent,
                    "sentiment_score": round(float(parsed.get("sentiment_score", 0.0)), 2),
                    "category_tag": str(parsed.get("category_tag", "General"))
                }
        except Exception as e:
            print(f"[AI Sentiment API Warning] Fallback to rule engine: {e}")

    return analyze_sentiment_rule_based(comment)


def seed_demo_feedback_data(db: Session):
    """Seed comprehensive feedback dataset matching 65% Positive, 25% Neutral, 10% Negative distribution."""
    count = db.query(Feedback).count()
    if count >= 20:
        return

    campaigns = db.query(Campaign).all()
    camp_id = campaigns[0].id if campaigns else 1
    camp_title = campaigns[0].title if campaigns else "Dengue Awareness Campaign"

    channels = ["email", "sms", "whatsapp", "push", "web"]
    languages = ["English", "Hindi", "Kannada", "Tamil", "Telugu"]
    locations = ["Bengaluru", "Mysuru", "Hubballi", "Mangaluru", "All"]

    sample_positives = [
        ("The emergency warning alert gave us plenty of time to prepare. Thank you!", 5, "Appreciation"),
        ("Very clear guidance on health protocols.", 5, "Information Clarity"),
        ("Received SMS alert in Kannada promptly. Excellent initiative!", 5, "Language Support"),
        ("The broadcast instructions were simple and easy to follow.", 4, "Clarity"),
        ("Great initiative by local authorities to keep citizens informed.", 5, "Public Service"),
        ("Audio message on WhatsApp was loud and crystal clear.", 5, "Audio Quality"),
        ("Very helpful information regarding vaccine centers near my location.", 4, "Local Guidance"),
        ("Timely notification on weather alerts saved our outdoor event.", 5, "Timelines"),
        ("Appreciate the multi-channel broadcast across SMS and WhatsApp.", 5, "Multi-Channel"),
        ("Clear and concise notice regarding water conservation rules.", 4, "Public Health"),
        ("Super helpful message, please keep sending periodic updates.", 5, "Appreciation"),
        ("Kudos to the emergency management team for rapid updates.", 5, "Emergency Response"),
        ("Notice was translated accurately into Kannada.", 4, "Translation")
    ]

    sample_neutrals = [
        ("Is there any helpline number to contact for further details?", 3, "Helpline Inquiry"),
        ("When will the next distribution drive take place in Mysuru?", 3, "Schedule Inquiry"),
        ("Received notification via SMS. Does it apply to rural areas as well?", 3, "Scope Query"),
        ("Please clarify if the water supply suspension affects layout 4.", 3, "Clarification"),
        ("Can we get this alert in Hindi as well?", 3, "Language Request")
    ]

    sample_negatives = [
        ("SMS notification was delayed by 2 hours. Please fix network gateway.", 1, "Delivery Delay"),
        ("Audio link was not opening on mobile web browser.", 2, "Technical Error")
    ]

    now_base = datetime.utcnow()
    feedback_objects = []

    # Insert Positives (65%)
    for idx, (txt, rating, cat) in enumerate(sample_positives):
        feedback_objects.append(Feedback(
            campaign_id=camp_id,
            campaign_title=camp_title,
            rating=rating,
            comment=txt,
            sentiment="Positive",
            sentiment_score=0.85,
            channel=channels[idx % len(channels)],
            language=languages[idx % len(languages)],
            location=locations[idx % len(locations)],
            category_tag=cat,
            created_at=now_base - timedelta(days=(idx % 7), hours=idx)
        ))

    # Insert Neutrals (25%)
    for idx, (txt, rating, cat) in enumerate(sample_neutrals):
        feedback_objects.append(Feedback(
            campaign_id=camp_id,
            campaign_title=camp_title,
            rating=rating,
            comment=txt,
            sentiment="Neutral",
            sentiment_score=0.0,
            channel=channels[(idx + 2) % len(channels)],
            language=languages[(idx + 1) % len(languages)],
            location=locations[(idx + 1) % len(locations)],
            category_tag=cat,
            created_at=now_base - timedelta(days=(idx % 7), hours=idx + 2)
        ))

    # Insert Negatives (10%)
    for idx, (txt, rating, cat) in enumerate(sample_negatives):
        feedback_objects.append(Feedback(
            campaign_id=camp_id,
            campaign_title=camp_title,
            rating=rating,
            comment=txt,
            sentiment="Negative",
            sentiment_score=-0.75,
            channel=channels[(idx + 4) % len(channels)],
            language=languages[(idx + 3) % len(languages)],
            location=locations[(idx + 3) % len(locations)],
            category_tag=cat,
            created_at=now_base - timedelta(days=(idx % 7), hours=idx + 4)
        ))

    db.bulk_save_objects(feedback_objects)
    db.commit()


def get_sentiment_dashboard_metrics(
    db: Session,
    campaign_id: Optional[int] = None,
    channel: Optional[str] = None,
    language: Optional[str] = None,
    location: Optional[str] = None
) -> Dict[str, Any]:
    """Calculate overview cards, sentiment percentages, and engagement trend from real DB data."""
    seed_demo_feedback_data(db)

    # ── Feedback query with filters ──────────────────────────────────────────
    query = db.query(Feedback)

    if campaign_id:
        query = query.filter(Feedback.campaign_id == campaign_id)
    if channel and channel.lower() != "all":
        query = query.filter(func.lower(Feedback.channel) == channel.lower())
    if language and language.lower() != "all":
        query = query.filter(func.lower(Feedback.language) == language.lower())
    if location and location.lower() != "all":
        query = query.filter(func.lower(Feedback.location) == location.lower())

    total_feedback = query.count() or 1

    pos_cnt = query.filter(Feedback.sentiment == "Positive").count()
    neu_cnt = query.filter(Feedback.sentiment == "Neutral").count()
    neg_cnt = query.filter(Feedback.sentiment == "Negative").count()

    def calc_pct(cnt: int) -> float:
        return round((cnt / total_feedback) * 100, 1)

    # ── Live tracking metrics for top summary cards ──────────────────────────
    # Import here to avoid circular import at module level
    from app.repositories import tracking_repository as tr

    delivery = tr.get_delivery_metrics(db, campaign_id)
    engagement = tr.get_engagement_metrics(db, campaign_id)

    total_sent = delivery["total_messages"]
    delivered_count = delivery["delivered"]["count"]
    open_rate_pct = engagement["open_rate"]["percentage"]
    ctr_pct = engagement["click_through_rate"]["percentage"]

    top_summary = {
        "total_sent": total_sent,
        "delivered": delivered_count,
        "failed": delivery["failed"]["count"],
        "pending": delivery["pending"]["count"],
        "retrying": delivery["retrying"]["count"],
        "open_rate": f"{open_rate_pct}%",
        "ctr": f"{ctr_pct}%",
        "responses": engagement["responses"]["count"],
        "participation": engagement["participation"]["count"],
    }

    # ── Sentiment overview (donut chart) ─────────────────────────────────────
    sentiment_overview = {
        "positive": {
            "count": pos_cnt,
            "percentage": calc_pct(pos_cnt)
        },
        "neutral": {
            "count": neu_cnt,
            "percentage": calc_pct(neu_cnt)
        },
        "negative": {
            "count": neg_cnt,
            "percentage": calc_pct(neg_cnt)
        }
    }

    # ── Real engagement trend: last 7 calendar days ───────────────────────────
    # Group feedback by date, compute per-day sentiment counts and open-rate %
    today = datetime.utcnow().date()
    day_labels = []
    engagement_trend = []

    # Build a mapping of date → per-sentiment counts from DB
    all_recent = (
        query.filter(Feedback.created_at >= datetime(today.year, today.month, today.day) - timedelta(days=6))
        .all()
    )

    day_buckets: Dict[str, Dict[str, int]] = {}
    for fb in all_recent:
        if fb.created_at is None:
            continue
        d = fb.created_at.strftime("%d %b")  # e.g. "22 Aug"
        if d not in day_buckets:
            day_buckets[d] = {"positive": 0, "neutral": 0, "negative": 0, "total": 0}
        day_buckets[d]["total"] += 1
        sentiment_key = (fb.sentiment or "neutral").lower()
        if sentiment_key in day_buckets[d]:
            day_buckets[d][sentiment_key] += 1

    for i in range(6, -1, -1):
        day_date = today - timedelta(days=i)
        label = day_date.strftime("%d %b")
        day_labels.append(label)
        bucket = day_buckets.get(label, {})
        day_total = bucket.get("total", 0) or 1

        pos_day = bucket.get("positive", 0)
        neu_day = bucket.get("neutral", 0)
        neg_day = bucket.get("negative", 0)

        # Express as percentage of day's feedback
        pos_pct = round((pos_day / day_total) * 100, 1) if bucket.get("total", 0) > 0 else 0
        neu_pct = round((neu_day / day_total) * 100, 1) if bucket.get("total", 0) > 0 else 0
        neg_pct = round((neg_day / day_total) * 100, 1) if bucket.get("total", 0) > 0 else 0

        # Rough per-day CTR approximation from engagement metrics (uniform distribution)
        day_ctr = round(ctr_pct * (pos_pct / 100) if pos_pct > 0 else ctr_pct * 0.3, 1)

        engagement_trend.append({
            "day": label,
            "positive": pos_pct,
            "neutral": neu_pct,
            "negative": neg_pct,
            "ctr": day_ctr,
            "count": bucket.get("total", 0)
        })

    return {
        "status": "success",
        "data": {
            "summary_cards": top_summary,
            "sentiment_overview": sentiment_overview,
            "engagement_trend": engagement_trend,
            "total_feedback_entries": total_feedback
        }
    }

