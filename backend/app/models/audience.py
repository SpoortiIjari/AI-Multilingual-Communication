from sqlalchemy import Column, Integer, String
from app.database.base import Base


class Audience(Base):
    __tablename__ = "audience"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String, nullable=False)

    phone = Column(String, unique=True, nullable=False)

    email = Column(String, unique=True)

    district = Column(String, nullable=False)

    language = Column(String, nullable=False)

    category = Column(String, nullable=False)
