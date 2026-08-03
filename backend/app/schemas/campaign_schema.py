from pydantic import BaseModel


class CampaignCreate(BaseModel):
    title: str
    message: str
    language: str
    district: str
    category: str
    campaign_type: str


class CampaignResponse(CampaignCreate):
    id: int
    status: str

    class Config:
        from_attributes = True
