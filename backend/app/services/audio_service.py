import os
from gtts import gTTS
from datetime import datetime


def generate_audio(text: str, language: str):

    LANGUAGE_CODES = {
        "English": "en",
        "Kannada": "kn",
        "Hindi": "hi",
        "Telugu": "te",
        "Tamil": "ta",
        "Malayalam": "ml"
    }

    lang = LANGUAGE_CODES.get(language, "en")

    tts = gTTS(
        text=text,
        lang=lang
    )

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"alert_{lang}_{timestamp}.mp3"

    folder = "app/audio/alerts"

    os.makedirs(folder, exist_ok=True)

    filepath = os.path.join(folder, filename)

    tts.save(filepath)

    return {
        "message": "Audio generated successfully!",
        "audio_file": filepath
    }
