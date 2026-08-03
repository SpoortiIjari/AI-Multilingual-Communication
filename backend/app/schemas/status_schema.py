from pydantic import BaseModel


class CampaignStatusUpdate(BaseModel):
    status: str
