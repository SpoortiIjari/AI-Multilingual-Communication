from pydantic import BaseModel


class TemplateCreate(BaseModel):
    title: str
    campaign_type: str
    language: str
    content: str


class TemplateResponse(TemplateCreate):
    id: int

    class Config:
        from_attributes = True
