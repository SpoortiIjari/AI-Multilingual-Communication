from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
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
    try:
        filepath = generate_audio(text, language)

        return FileResponse(
            path=filepath,
            media_type="audio/mpeg",
            filename="generated_audio.mp3"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Audio generation failed: {str(e)}"
        )
