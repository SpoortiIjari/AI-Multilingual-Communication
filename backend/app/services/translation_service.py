from deep_translator import GoogleTranslator
from sqlalchemy.orm import Session

from app.models.translation import Translation
from app.schemas.translation_schema import TranslationRequest

LANGUAGE_CODES = {
    "English": "en",
    "Kannada": "kn",
    "Hindi": "hi",
    "Telugu": "te",
    "Tamil": "ta",
    "Malayalam": "ml"
}


def translate_text(db: Session, request: TranslationRequest):

    source = LANGUAGE_CODES.get(request.source_language, "en")
    target = LANGUAGE_CODES.get(request.target_language, "en")

    translated = GoogleTranslator(
        source=source,
        target=target
    ).translate(request.text)

    translation = Translation(
        original_text=request.text,
        translated_text=translated,
        source_language=request.source_language,
        target_language=request.target_language
    )

    db.add(translation)
    db.commit()
    db.refresh(translation)

    return translation
