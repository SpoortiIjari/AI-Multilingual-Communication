from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.feedback_schema import FeedbackCreate
from app.services import feedback_service

router = APIRouter(
    prefix="/feedback",
    tags=["Feedback"]
)


@router.post("/")
def create_feedback(
    feedback: FeedbackCreate,
    db: Session = Depends(get_db)
):
    return feedback_service.create_feedback(
        db,
        feedback
    )


@router.get("/")
def get_feedback(
    db: Session = Depends(get_db)
):
    return feedback_service.get_all_feedback(db)
