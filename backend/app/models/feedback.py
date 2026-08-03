from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime

from app.database.base import Base


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id")
    )

    audience_id = Column(
        Integer,
        ForeignKey("audience.id")
    )

    rating = Column(Integer)

    comment = Column(String)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
