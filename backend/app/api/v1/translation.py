from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.translation_schema import TranslationRequest
from app.services.translation_service import translate_text

router = APIRouter(
    prefix="/translation",
    tags=["Translation"]
)


@router.post("/")
def translate(
    request: TranslationRequest,
    db: Session = Depends(get_db)
):
    return translate_text(db, request)
