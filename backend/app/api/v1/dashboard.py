from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.campaign import Campaign
from app.models.audience import Audience
from app.models.notification import Notification
from app.models.template import Template

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    return {
        "campaigns": db.query(func.count(Campaign.id)).scalar(),
        "audience": db.query(func.count(Audience.id)).scalar(),
        "notifications": db.query(func.count(Notification.id)).scalar(),
        "templates": db.query(func.count(Template.id)).scalar()
    }
