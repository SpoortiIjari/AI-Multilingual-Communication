from sqlalchemy.orm import Session

from app.models.user import User
from app.models.audience import Audience
from app.models.campaign import Campaign
from app.models.notification import Notification


def get_dashboard_data(db: Session):

    total_users = db.query(User).count()

    total_audience = db.query(Audience).count()

    total_campaigns = db.query(Campaign).count()

    total_notifications = db.query(Notification).count()

    delivered = db.query(Notification).filter(
        Notification.status == "Delivered"
    ).count()

    pending = db.query(Notification).filter(
        Notification.status == "Pending"
    ).count()

    return {
        "total_users": total_users,
        "total_audience": total_audience,
        "total_campaigns": total_campaigns,
        "total_notifications": total_notifications,
        "delivered": delivered,
        "pending": pending
    }
