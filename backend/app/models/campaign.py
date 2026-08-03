from sqlalchemy import Column, Integer, String, Text

from app.database.base import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)

    message = Column(Text, nullable=False)

    language = Column(String, nullable=False)

    district = Column(String, nullable=False)

    category = Column(String, nullable=False)

    status = Column(String, default="Draft")

    created_by = Column(String, nullable=False)

    campaign_type = Column(String)
