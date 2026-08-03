from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services.delivery_service import deliver_notification

router = APIRouter(
    prefix="/delivery",
    tags=["Delivery"]
)


@router.post("/{notification_id}")
def deliver(notification_id: int, db: Session = Depends(get_db)):

    notification = deliver_notification(db, notification_id)

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return {
        "message": "Notification delivered successfully!",
        "data": notification
    }
