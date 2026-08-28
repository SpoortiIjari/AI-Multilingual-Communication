from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from datetime import datetime

from app.models.feedback import Feedback
from app.services import sentiment_service


def create_feedback_record(db: Session, feedback_data: Dict[str, Any]) -> Feedback:
    """Create a feedback entry and automatically perform AI sentiment analysis."""
    comment = feedback_data.get("comment", "")
    analysis = sentiment_service.analyze_sentiment(comment)

    fb = Feedback(
        campaign_id=feedback_data.get("campaign_id"),
        campaign_title=feedback_data.get("campaign_title", "General Campaign"),
        audience_id=feedback_data.get("audience_id"),
        rating=feedback_data.get("rating", 5),
        comment=comment,
        sentiment=analysis.get("sentiment", "Neutral"),
        sentiment_score=analysis.get("sentiment_score", 0.0),
        channel=feedback_data.get("channel", "web"),
        language=feedback_data.get("language", "English"),
        location=feedback_data.get("location", "All"),
        category_tag=analysis.get("category_tag", "General"),
        created_at=datetime.utcnow()
    )

    db.add(fb)
    db.commit()
    db.refresh(fb)
    return fb


def get_feedback_list(
    db: Session,
    campaign_id: Optional[int] = None,
    sentiment: Optional[str] = None,
    channel: Optional[str] = None,
    language: Optional[str] = None,
    location: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
) -> List[Feedback]:
    """Retrieve feedback records with optional filtering and search."""
    sentiment_service.seed_demo_feedback_data(db)

    query = db.query(Feedback)

    if campaign_id:
        query = query.filter(Feedback.campaign_id == campaign_id)
    if sentiment and sentiment.lower() != "all":
        query = query.filter(func.lower(Feedback.sentiment) == sentiment.lower())
    if channel and channel.lower() != "all":
        query = query.filter(func.lower(Feedback.channel) == channel.lower())
    if language and language.lower() != "all":
        query = query.filter(func.lower(Feedback.language) == language.lower())
    if location and location.lower() != "all":
        query = query.filter(func.lower(Feedback.location) == location.lower())
    if search:
        s = f"%{search}%"
        query = query.filter(or_(
            Feedback.comment.like(s),
            Feedback.campaign_title.like(s),
            Feedback.category_tag.like(s)
        ))

    return query.order_by(Feedback.id.desc()).offset(offset).limit(limit).all()


def reanalyze_all_feedback(db: Session) -> int:
    """Bulk re-analyze sentiment for existing feedback records."""
    all_fb = db.query(Feedback).all()
    count = 0
    for fb in all_fb:
        res = sentiment_service.analyze_sentiment(fb.comment)
        fb.sentiment = res.get("sentiment", "Neutral")
        fb.sentiment_score = res.get("sentiment_score", 0.0)
        fb.category_tag = res.get("category_tag", "General")
        count += 1
    db.commit()
    return count
