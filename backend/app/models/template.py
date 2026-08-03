from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.database.base import Base


class Template(Base):
    __tablename__ = "templates"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200))
    campaign_type = Column(String(100))
    language = Column(String(100))
    content = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
