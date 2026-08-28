from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database.base import Base


class CampaignSchedule(Base):
    __tablename__ = "campaign_schedules"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, index=True, nullable=False)
    campaign_name = Column(String, nullable=False)
    scheduled_at_utc = Column(String, index=True, nullable=False)
    scheduled_date = Column(String, nullable=False)
    scheduled_time = Column(String, nullable=False)
    timezone = Column(String, default="Asia/Kolkata", nullable=False)
    frequency = Column(String, default="One Time", nullable=False)
    audience_id = Column(Integer, nullable=True)
    audience_type = Column(String, default="all", nullable=False)
    audience_target = Column(String, nullable=True)
    channels = Column(Text, nullable=False)  # Stored as JSON string list e.g. ["email", "sms"]
    priority = Column(String, default="Normal", nullable=False)  # Low, Normal, High, Critical
    status = Column(String, default="scheduled", index=True, nullable=False)  # scheduled, processing, sent, partially_sent, failed, cancelled, blocked
    created_by = Column(String, nullable=True)
    created_at = Column(String, nullable=False)
    updated_at = Column(String, nullable=False)
    last_execution_time = Column(String, nullable=True)
    next_execution_time = Column(String, nullable=True)
    error_message = Column(Text, nullable=True)
