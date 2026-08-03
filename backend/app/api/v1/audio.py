from fastapi import APIRouter

from app.services.audio_service import generate_audio

router = APIRouter(
    prefix="/audio",
    tags=["Audio"]
)


@router.post("/")
def create_audio(
    text: str,
    language: str
):
    return generate_audio(
        text,
        language
    )
