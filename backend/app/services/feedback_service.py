from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from app.repositories import feedback_repository
from app.services import sentiment_service


def create_feedback(db: Session, feedback_data: Any):
    """Create feedback entry with automated AI sentiment analysis."""
    if hasattr(feedback_data, "dict"):
        data = feedback_data.dict()
    elif isinstance(feedback_data, dict):
        data = feedback_data
    else:
        data = {"comment": str(feedback_data)}

    record = feedback_repository.create_feedback_record(db, data)
    return {
        "status": "success",
        "message": "Feedback submitted and analyzed successfully.",
        "data": record
    }


def get_all_feedback(
    db: Session,
    campaign_id: Optional[int] = None,
    sentiment: Optional[str] = None,
    channel: Optional[str] = None,
    language: Optional[str] = None,
    location: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
):
    """Retrieve feedback list with search and filter attributes."""
    records = feedback_repository.get_feedback_list(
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

    return {
        "status": "success",
        "count": len(records),
        "data": records
    }


def get_analytics_summary(
    db: Session,
    campaign_id: Optional[int] = None,
    channel: Optional[str] = None,
    language: Optional[str] = None,
    location: Optional[str] = None
):
    """Retrieve sentiment dashboard analytics."""
    return sentiment_service.get_sentiment_dashboard_metrics(
        db=db,
        campaign_id=campaign_id,
        channel=channel,
        language=language,
        location=location
    )


def reanalyze_feedback(db: Session):
    """Bulk reanalyze sentiment for all feedback records."""
    count = feedback_repository.reanalyze_all_feedback(db)
    return {
        "status": "success",
        "message": f"Successfully reanalyzed sentiment for {count} feedback entries.",
        "count": count
    }
