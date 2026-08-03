from pydantic import BaseModel


class FeedbackCreate(BaseModel):
    campaign_id: int
    audience_id: int
    rating: int
    comment: str
