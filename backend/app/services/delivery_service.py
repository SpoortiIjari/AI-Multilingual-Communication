from datetime import datetime
from sqlalchemy.orm import Session

from app.models.notification import Notification


def deliver_notification(db: Session, notification_id: int):
    notification = db.query(Notification).filter(
        Notification.id == notification_id
    ).first()

    if not notification:
        return None

    # Simulate delivery
    notification.status = "Delivered"
    notification.delivery_type = "Email"
    notification.delivered_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    db.commit()
    db.refresh(notification)

    return notification
