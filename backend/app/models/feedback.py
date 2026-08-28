from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from datetime import datetime

from app.database.base import Base


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id"),
        nullable=True
    )

    campaign_title = Column(String, nullable=True)

    audience_id = Column(
        Integer,
        ForeignKey("audience.id"),
        nullable=True
    )

    rating = Column(Integer, nullable=True)

    comment = Column(String, nullable=False)

    sentiment = Column(String, default="Neutral", index=True, nullable=False)  # Positive, Neutral, Negative
    sentiment_score = Column(Float, default=0.0, nullable=False)
    channel = Column(String, default="web", index=True, nullable=False)  # email, sms, whatsapp, push, web, form
    language = Column(String, default="English", index=True, nullable=False)
    location = Column(String, default="All", index=True, nullable=False)
    category_tag = Column(String, nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
