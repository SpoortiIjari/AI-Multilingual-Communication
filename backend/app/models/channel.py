from sqlalchemy import Column, Integer, String, Boolean, Text
from app.database.base import Base


class ChannelConfig(Base):
    __tablename__ = "channel_configs"

    id = Column(Integer, primary_key=True, index=True)
    channel_key = Column(String, unique=True, index=True, nullable=False)
    channel_name = Column(String, nullable=False)
    enabled = Column(Boolean, default=True, nullable=False)
    config_status = Column(String, default="Connected", nullable=False)
    provider_info = Column(String, nullable=True)
    updated_at = Column(String, nullable=True)


class ChannelDeliveryLog(Base):
    __tablename__ = "channel_delivery_logs"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, index=True, nullable=False)
    channel = Column(String, index=True, nullable=False)
    recipient = Column(String, nullable=True)
    status = Column(String, nullable=False)  # Delivered, Failed, Pending, Retrying
    timestamp = Column(String, nullable=False)
    updated_at = Column(String, nullable=True)
    retry_count = Column(Integer, default=0, nullable=False)
    max_retries = Column(Integer, default=3, nullable=False)
    opened = Column(Boolean, default=False, nullable=False)
    clicked = Column(Boolean, default=False, nullable=False)
    responded = Column(Boolean, default=False, nullable=False)
    participated = Column(Boolean, default=False, nullable=False)
    details = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)


class WebBroadcast(Base):
    __tablename__ = "web_broadcasts"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, index=True, nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    category = Column(String, nullable=True)
    district = Column(String, nullable=True)
    created_at = Column(String, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
