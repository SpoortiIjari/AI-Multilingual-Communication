from pydantic import BaseModel


class CampaignFromTemplate(BaseModel):
    template_id: int
    district: str
    category: str
