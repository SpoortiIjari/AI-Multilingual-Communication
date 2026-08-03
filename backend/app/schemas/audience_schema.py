from pydantic import BaseModel, EmailStr
from typing import Optional


class AudienceCreate(BaseModel):
    full_name: str
    phone: str
    email: Optional[EmailStr] = None
    district: str
    language: str
    category: str


class AudienceResponse(AudienceCreate):
    id: int

    class Config:
        from_attributes = True
