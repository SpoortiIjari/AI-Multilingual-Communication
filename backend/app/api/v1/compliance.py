import os
import json
from fastapi import APIRouter
from pydantic import BaseModel, Field
from google import genai
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(
    prefix="/compliance",
    tags=["Compliance"]
)

# --------------------------------------------------
# Gemini client
# --------------------------------------------------

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

print("Compliance Gemini Key loaded:", bool(os.getenv("GEMINI_API_KEY")))


# --------------------------------------------------
# Request model
# --------------------------------------------------

class ComplianceRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=4000
    )

    message_type: str = "announcement"


# --------------------------------------------------
# Rule-based compliance check
# --------------------------------------------------

def rule_based_check(message: str, message_type: str):

    text = message.lower()

    issues = []

    # Inappropriate / abusive language
    inappropriate_words = [
        "idiot",
        "stupid",
        "shut up",
        "fool"
    ]

    if any(word in text for word in inappropriate_words):
        issues.append(
            "Message contains inappropriate or disrespectful language."
        )

    # Threatening language
    threatening_words = [
        "you will be punished",
        "you will be arrested",
        "we will punish you",
        "you must obey"
    ]

    if any(word in text for word in threatening_words):
        issues.append(
            "Message may contain threatening or coercive language."
        )

    # Excessively casual language
    casual_words = [
        "lol",
        "bro",
        "guys",
        "cool"
    ]

    if any(word in text for word in casual_words):
        issues.append(
            "Message may be too casual for official communication."
        )

    # Alert quality
    if message_type.lower() == "alert":

        action_words = [
            # English
            "please",
            "avoid",
            "stay",
            "contact",
            "follow",
            "immediately"

            # Hindi
            "सावधान",
            "बचें",
            "पालन करें",
            "तुरंत",
            "सुरक्षित रहें",

            # Kannada
            "ಜಾಗರೂಕರಾಗಿ",
            "ತಪ್ಪಿಸಿ",
            "ಪಾಲಿಸಿ",
            "ತಕ್ಷಣ",
            "ಸುರಕ್ಷಿತವಾಗಿರಿ",

            # Telugu
            "జాగ్రత్తగా",
            "వద్దు",
            "పాటించాలి",
            "వెంటనే",
            "సురక్షితంగా",
            "పాటించండి",

            # Tamil
            "கவனமாக",
            "தவிர்க்கவும்",
            "பின்பற்றவும்",
            "உடனடியாக",
            "பாதுகாப்பாக",

            # Malayalam
            "ജാഗ്രത",
            "ഒഴിവാക്കുക",
            "പാലിക്കുക",
            "ഉടൻ",
            "സുരക്ഷിതമായി"
        ]

        if not any(word in text for word in action_words):
            issues.append(
                "Alert should clearly provide an action or safety instruction."
            )

    return issues


# --------------------------------------------------
# AI compliance check
# --------------------------------------------------

def ai_compliance_check(message: str, message_type: str):

    prompt = f"""
You are a compliance and quality checker for JanSamvad AI,
a government/public communication platform.

Review the following public communication message.

MESSAGE TYPE:
{message_type}

MESSAGE:
{message}

Check whether the message is:

1. Respectful and professional
2. Free from abusive or insulting language
3. Free from threatening or coercive language
4. Clear and understandable
5. Appropriate for official public communication
6. Not misleading or unnecessarily alarming
7. Suitable for the specified message type

Return ONLY valid JSON in exactly this format:

{{
  "status": "approved",
  "issues": [],
  "suggestions": []
}}

If there are problems, use:

{{
  "status": "needs_review",
  "issues": ["problem 1", "problem 2"],
  "suggestions": ["suggestion 1"]
}}

Do not include markdown.
Do not include explanations outside the JSON.
"""

    response = client.models.generate_content(
        model="gemini-flash-latest",
        contents=prompt
    )

    ai_text = response.text.strip()

    # Remove accidental markdown code fences
    if ai_text.startswith("```"):
        ai_text = ai_text.replace("```json", "")
        ai_text = ai_text.replace("```", "")
        ai_text = ai_text.strip()

    try:
        result = json.loads(ai_text)

        return {
            "status": result.get("status", "needs_review"),
            "issues": result.get("issues", []),
            "suggestions": result.get("suggestions", [])
        }

    except Exception:

        # If Gemini returns unexpected text,
        # do not allow the message to be automatically approved.
        return {
            "status": "needs_review",
            "issues": [
                "AI compliance response could not be interpreted."
            ],
            "suggestions": [
                "Manual review is required."
            ]
        }


# --------------------------------------------------
# Compliance endpoint
# --------------------------------------------------

@router.post("/check")
def check_compliance(request: ComplianceRequest):

    message = request.message.strip()

    # ---------------------------------------------
    # 1. Rule-based check
    # ---------------------------------------------

    rule_issues = rule_based_check(
        message,
        request.message_type
    )

    # ---------------------------------------------
    # 2. AI-based check
    # ---------------------------------------------

    try:

        ai_result = ai_compliance_check(
            message,
            request.message_type
        )

        ai_available = True

    except Exception as e:

        print("AI Compliance Error:", str(e))

        # Gemini unavailable — use rule-based compliance as fallback
        ai_result = {
            "status": "approved" if not rule_issues else "needs_review",
            "issues": [],
            "suggestions": [
                "AI compliance service unavailable. Rule-based compliance check was used."
            ]
        }

        ai_available = False

    # ---------------------------------------------
    # 3. Combine results
    # ---------------------------------------------

    all_issues = []

    all_issues.extend(rule_issues)
    all_issues.extend(ai_result.get("issues", []))

    # Remove duplicate issues
    all_issues = list(dict.fromkeys(all_issues))

    suggestions = ai_result.get("suggestions", [])

    # ---------------------------------------------
    # 4. Final decision
    # ---------------------------------------------

    if all_issues:

        status = "needs_review"
        ready_to_send = False

    else:

        status = "approved"
        ready_to_send = True

    # ---------------------------------------------
    # 5. Response
    # ---------------------------------------------

    return {
        "status": status,
        "ready_to_send": ready_to_send,
        "issues": all_issues,
        "suggestions": suggestions,
        "message": message,
        "check_type": (
            "rule_based + AI"
            if ai_available
            else "rule_based_fallback"
        )
    }
