from sqlalchemy import Column, Integer, String
from app.database.base import Base
from sqlalchemy import Column, String


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    campaign_id = Column(Integer, nullable=False)

    audience_id = Column(Integer, nullable=False)

    status = Column(String, default="Pending")

    delivery_type = Column(String, default="Email")

    delivered_at = Column(String, nullable=True)

    audio_path = Column(String, nullable=True)
