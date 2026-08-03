from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.schemas.feedback_schema import FeedbackCreate


def create_feedback(db: Session, feedback: FeedbackCreate):

    new_feedback = Feedback(
        campaign_id=feedback.campaign_id,
        audience_id=feedback.audience_id,
        rating=feedback.rating,
        comment=feedback.comment
    )

    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return new_feedback


def get_all_feedback(db: Session):
    return db.query(Feedback).all()
