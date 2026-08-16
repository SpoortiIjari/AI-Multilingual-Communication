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


def translate_in_chunks(text: str, source: str, target: str) -> str:
    """
    Translate long text in smaller chunks to avoid
    translation service request failures.
    """

    if not text.strip():
        return text

    # Split by paragraphs
    paragraphs = text.split("\n")

    translated_parts = []

    translator = GoogleTranslator(
        source=source,
        target=target
    )

    for paragraph in paragraphs:

        # Preserve empty lines
        if not paragraph.strip():
            translated_parts.append("")
            continue

        # Translate each paragraph separately
        translated = translator.translate(paragraph)

        if translated:
            translated_parts.append(translated)
        else:
            translated_parts.append(paragraph)

    return "\n".join(translated_parts)


def translate_text(db: Session, request: TranslationRequest):

    source = LANGUAGE_CODES.get(request.source_language, "en")
    target = LANGUAGE_CODES.get(request.target_language, "en")

    # translated = GoogleTranslator(
    #  source=source,
    # target=target
    # ).translate(request.text)

    if source == target:
        translated = request.text

    else:
        translated = translate_in_chunks(
            request.text,
            source,
            target
        )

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


def translate_message(text: str, target_language: str) -> str:
    """
    Translate approved English content.
    If the requested language is unavailable,
    return the original English message as fallback.
    """

    target = LANGUAGE_CODES.get(target_language)

    # Unsupported language → English fallback
    if not target:
        return text

    # English → no translation needed
    if target == "en":
        return text

    # try:
     #   translated = GoogleTranslator(
      #      source="en",
       #     target=target
        # ).translate(text)

        # If translator returns nothing, use English
        # if not translated:
        #   return text

        # return translated

   # except Exception:
        # Translation failure → English fallback
    #    return text

    try:

        translated = translate_in_chunks(
            text,
            "en",
            target
        )

        if not translated:
            return text

        return translated

    except Exception as e:

        print("Translation Error:", e)

        # English fallback
        return text
