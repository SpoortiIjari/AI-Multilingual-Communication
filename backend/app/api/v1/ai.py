from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.translation_service import translate_message

router = APIRouter(prefix="/ai", tags=["AI"])

class MessageGenerationRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    language: str
    audience: str
    tone: str
    message_type: str

@router.post("/generate")
def generate_message(request: MessageGenerationRequest):
    message = (
        f"{request.message_type} advisory for {request.audience}. "
        f"Tone: {request.tone}. {request.prompt.strip()}"
    )
    return {"message": translate_message(message, request.language)}
