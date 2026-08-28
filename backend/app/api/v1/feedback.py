from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.feedback_schema import FeedbackCreate
from app.services import feedback_service

router = APIRouter(
    prefix="/feedback",
    tags=["Feedback & Sentiment Analysis"]
)


@router.post("/")
def create_feedback(
    feedback: FeedbackCreate,
    db: Session = Depends(get_db)
):
    """Submit new feedback and perform AI-powered sentiment analysis."""
    return feedback_service.create_feedback(db, feedback)


@router.get("/")
def get_feedback(
    campaign_id: Optional[int] = Query(None),
    sentiment: Optional[str] = Query(None, description="Positive, Neutral, Negative, or All"),
    channel: Optional[str] = Query(None, description="email, sms, whatsapp, push, web, form, or All"),
    language: Optional[str] = Query(None, description="English, Hindi, Kannada, Tamil, etc."),
    location: Optional[str] = Query(None, description="Bengaluru, Mysuru, Hubballi, etc."),
    search: Optional[str] = Query(None, description="Search comment text or campaign title"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Retrieve list of captured feedback entries with filters."""
    return feedback_service.get_all_feedback(
        db=db,
        campaign_id=campaign_id,
        sentiment=sentiment,
        channel=channel,
        language=language,
        location=location,
        search=search,
        limit=limit,
        offset=offset
    )


@router.get("/analytics")
def get_sentiment_analytics(
    campaign_id: Optional[int] = Query(None),
    channel: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve full sentiment overview (donut chart data), top cards, and engagement trend time-series."""
    return feedback_service.get_analytics_summary(
        db=db,
        campaign_id=campaign_id,
        channel=channel,
        language=language,
        location=location
    )


@router.post("/reanalyze")
def reanalyze_all(
    db: Session = Depends(get_db)
):
    """Trigger bulk AI re-analysis for existing feedback entries."""
    return feedback_service.reanalyze_feedback(db)
