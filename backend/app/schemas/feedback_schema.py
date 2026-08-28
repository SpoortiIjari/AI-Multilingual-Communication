from typing import Optional
from pydantic import BaseModel


class FeedbackCreate(BaseModel):
    campaign_id: Optional[int] = None
    campaign_title: Optional[str] = None
    audience_id: Optional[int] = None
    rating: Optional[int] = 5
    comment: str
    channel: Optional[str] = "web"
    language: Optional[str] = "English"
    location: Optional[str] = "All"
