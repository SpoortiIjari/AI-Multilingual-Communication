from pydantic import BaseModel


class NotificationCreate(BaseModel):
    campaign_id: int
    audience_id: int
