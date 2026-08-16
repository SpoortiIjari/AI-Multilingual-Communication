from app.services.translation_service import translate_message
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from dotenv import load_dotenv
import json

load_dotenv()


router = APIRouter(prefix="/ai", tags=["AI"])


class MessageGenerationRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    language: str
    audience: str
    tone: str
    message_type: str


class PersonalizationRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    audience: str
    tone: str = "Professional"


# Gemini client
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

print("Gemini Key loaded:", bool(os.getenv("GEMINI_API_KEY")))


def check_tone(message: str, requested_tone: str):

    text = message.lower()

    harsh_words = [
        "idiot",
        "stupid",
        "must obey",
        "you will be punished",
        "shut down"
    ]

    casual_words = [
        "hey",
        "guys",
        "lol",
        "yeah",
        "cool",
        "bro"
    ]

    urgent_words = [
        "emergency",
        "immediately",
        "urgent",
        "danger",
        "warning",
        "alert"
    ]

    if any(word in text for word in harsh_words):
        detected_tone = "Harsh"
        warning = "Message may sound too harsh."

    elif any(word in text for word in casual_words):
        detected_tone = "Too Casual"
        warning = "Message may sound too casual for an official communication."

    elif any(word in text for word in urgent_words):
        detected_tone = "Urgent"
        warning = "Urgent tone detected."

    else:
        detected_tone = requested_tone
        warning = "Tone appears appropriate."

    return {
        "detected_tone": detected_tone,
        "requested_tone": requested_tone,
        "warning": warning
    }

# ============================================================
# SENTIMENT + TONE OPTIMIZATION
# ============================================================


class SentimentToneRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    requested_tone: str = "Professional"
    audience: str = "General public"


def analyze_sentiment_and_tone(
    message: str,
    requested_tone: str,
    audience: str
):

    prompt = f"""
You are JanSamvad AI, a public communication quality assistant.

Analyze the following public communication message.

MESSAGE:
{message}

REQUESTED TONE:
{requested_tone}

TARGET AUDIENCE:
{audience}

Analyze:

1. Overall sentiment
   - Positive
   - Neutral
   - Negative
   - Mixed

2. Actual tone
   - Professional
   - Friendly
   - Informative
   - Urgent
   - Harsh
   - Casual
   - Fear-inducing
   - Other

3. Whether the tone is appropriate for the requested tone
   and target audience.

4. Give practical suggestions if improvement is required.

Return ONLY valid JSON:

{{
    "sentiment": "Neutral",
    "tone": "Professional",
    "appropriate": true,
    "suggestions": []
}}

If improvement is needed:

{{
    "sentiment": "Negative",
    "tone": "Harsh",
    "appropriate": false,
    "suggestions": [
        "Use respectful language.",
        "Avoid threatening wording."
    ]
}}

Do not include markdown.
Do not include explanations outside the JSON.
"""

    try:

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        ai_text = response.text.strip()

        # Remove accidental markdown code fences
        if ai_text.startswith("```"):
            ai_text = ai_text.replace("```json", "")
            ai_text = ai_text.replace("```", "")
            ai_text = ai_text.strip()

        result = json.loads(ai_text)

        return {
            "sentiment": result.get("sentiment", "Neutral"),
            "tone": result.get("tone", requested_tone),
            "appropriate": result.get("appropriate", True),
            "suggestions": result.get("suggestions", [])
        }

    except Exception as e:

        print("Sentiment/Tone Analysis Error:", e)

        # Fall back to the existing rule-based tone checker
        tone_result = check_tone(
            message,
            requested_tone
        )

        return {
            "sentiment": "Unknown",
            "tone": tone_result["detected_tone"],
            "appropriate": (
                tone_result["detected_tone"] == requested_tone
            ),
            "suggestions": [
                "AI sentiment analysis is temporarily unavailable.",
                "Review the message manually."
            ]
        }


@router.post("/sentiment-tone")
def sentiment_tone_analysis(request: SentimentToneRequest):

    result = analyze_sentiment_and_tone(
        request.message,
        request.requested_tone,
        request.audience
    )

    return {
        "message": request.message,
        "audience": request.audience,
        "requested_tone": request.requested_tone,
        "sentiment": result["sentiment"],
        "detected_tone": result["tone"],
        "appropriate": result["appropriate"],
        "suggestions": result["suggestions"]
    }


@router.post("/personalize")
def personalize_message(request: PersonalizationRequest):

    audience_templates = {

        "general public": """
Use simple language that ordinary citizens can understand.
Avoid technical terminology.
Make the information practical and easy to follow.
""",

        "college students": """
Use simple, engaging language suitable for college students.
Keep the information clear and relevant to student life.
Avoid unnecessary technical terminology.
""",

        "students": """
Use simple and engaging language suitable for students.
Explain important information clearly and provide practical actions.
""",

        "professionals": """
Use formal, precise and professional language.
Use relevant technical terminology where appropriate.
Focus on actionable and useful information.
""",

        "healthcare professionals": """
Use formal and precise healthcare terminology where appropriate.
Focus on professional responsibilities and actionable information.
""",

        "emergency responders": """
Use concise, action-oriented language.
Clearly identify the situation, priority actions,
and information required for emergency response.
"""
    }

    audience_template = audience_templates.get(
        request.audience.strip().lower(),
        """
Use clear and appropriate language for the specified audience.
Do not introduce unnecessary technical terminology.
"""
    )

    personalization_prompt = f"""
You are JanSamvad AI, a public communication personalization assistant.

Your task is to adapt the following approved English public
communication message for a specific audience.

ORIGINAL MESSAGE:
{request.message.strip()}

TARGET AUDIENCE:
{request.audience}

REQUESTED TONE:
{request.tone}

AUDIENCE INSTRUCTIONS:
{audience_template}

IMPORTANT:

- Preserve the original meaning and important facts.
- Do not invent statistics, dates, locations, authorities,
  emergency numbers, or government orders.
- Change the vocabulary, explanation level and presentation
  according to the target audience.
- Keep the tone appropriate for official communication.
- Do not remove important safety instructions.
- Do not add unrelated information.
- Keep the result in ENGLISH.
- Do not translate the message.

Return ONLY the personalized communication message.
Do not mention these instructions, AI, Gemini, or internal processing.
"""

    try:

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=personalization_prompt
        )

        personalized_message = response.text.strip()

        return {
            "message": personalized_message,
            "audience": request.audience,
            "tone": request.tone,
            "status": "personalized"
        }

    except Exception as e:

        print("Personalization Error:", e)

        raise HTTPException(
            status_code=503,
            detail="Personalization service is temporarily unavailable."
        )


@router.post("/generate")
def generate_message(request: MessageGenerationRequest):

    campaign_type = request.message_type.strip().lower()

    # Campaign-specific instructions
    # Campaign-specific instructions
    prompt_templates = {

        "alert": """
    Create a SHORT, urgent, and action-oriented public safety alert.

    Start with a clear warning or alert heading.

    Immediately explain:
    - what is happening
    - who may be affected
    - the most important risk
    - what people should do immediately
    - what people should avoid

    Use concise sentences and bullet points where useful.

    Do not include unnecessary background information.
    The message should be easy to understand quickly during an emergency.
    """,

        "announcement": """
    Create a clear and professional public announcement.

    Explain:
    - what is being announced
    - why it is important
    - who is affected
    - important details
    - what action the audience needs to take

    Use a clear heading and organize the information logically.
    The message should be informative but not unnecessarily long.
    """,

        "awareness": """
    Create an educational and informative public awareness message.

    Explain:
    - the problem
    - why it matters
    - possible consequences
    - preventive measures
    - recommended actions

    Use simple, responsible and engaging language.
    Provide useful information rather than simply repeating the campaign brief.
    """
    }

    # Normalize different names users may enter
    campaign_aliases = {
        "emergency alert": "alert",
        "public alert": "alert",
        "alert": "alert",

        "public announcement": "announcement",
        "official announcement": "announcement",
        "announcement": "announcement",

        "awareness announcement": "awareness",
        "public awareness": "awareness",
        "awareness message": "awareness",
        "awareness": "awareness"
    }

    campaign_type = request.message_type.strip().lower()

    # Convert the user's campaign type to the correct template
    campaign_key = campaign_aliases.get(campaign_type, campaign_type)

    campaign_template = prompt_templates.get(
        campaign_key,
        """
    Create a clear, informative and easy-to-understand
    public communication message appropriate for the target audience.
    """
    )

    # Audience-specific instructions
    audience_templates = {

        "general public": """
Use simple language that ordinary citizens can understand.
Avoid technical terms.
Make instructions practical and easy to follow.
""",

        "college students": """
Use simple, engaging language suitable for college students.
Keep the message informative but easy to understand.
Use examples relevant to student life when appropriate.
Avoid unnecessary technical terminology.
""",

        "students": """
Use simple and engaging language suitable for students.
Explain important information clearly and provide practical actions.
""",

        "professionals": """
Use formal and precise language suitable for professionals.
Include technical details only when useful.
""",

        "healthcare professionals": """
Use formal, precise and professional language.
Relevant medical or technical terminology may be used when appropriate.
Focus on actionable information and professional responsibilities.
""",

        "emergency responders": """
Use concise, action-oriented language.
Clearly state the situation, priority actions,
and information required for emergency response.
"""
    }

    audience_template = audience_templates.get(
        request.audience.strip().lower(),
        """
Use clear and appropriate language for the target audience.
"""
    )

    # Final prompt sent to Gemini
    gemini_prompt = gemini_prompt = f"""
You are JanSamvad AI, an intelligent public communication assistant
used by government departments, educational institutions,
healthcare organizations, NGOs and emergency response teams.

Your task is to transform the campaign brief into a COMPLETE,
DETAILED and READY-TO-SEND public communication message.

CAMPAIGN TYPE:
{request.message_type}

AUDIENCE:
{request.audience}

REQUESTED TONE:
{request.tone}

TARGET LANGUAGE:
{request.language}

CAMPAIGN INSTRUCTIONS:
{campaign_template}

AUDIENCE INSTRUCTIONS:
{audience_template}

CAMPAIGN BRIEF:
{request.prompt.strip()}


IMPORTANT CONTENT REQUIREMENTS:

Do NOT simply repeat or slightly rewrite the campaign brief.

Expand the brief into a useful and informative public message.

The message should explain:

1. What is happening.
2. Why the situation is important.
3. What could happen if people ignore the situation.
4. Who is most likely to be affected.
5. The possible risks, consequences or impact.
6. What people should immediately do.
7. What people should avoid doing.
8. Important safety precautions.
9. Special precautions for vulnerable groups when relevant.
10. What people should do if the situation becomes severe.
11. When relevant, advise people to follow official instructions
    from local authorities.
12. End with a clear and reassuring safety message.


FOR EMERGENCY / WEATHER ALERTS:

Include practical safety instructions.

Explain possible consequences such as:
- flooding
- traffic disruption
- damage to property
- danger to people or animals
- power disruption
- health or safety risks

Only include consequences that are reasonably related to the
given campaign brief.

Give clear actions that ordinary people can follow.


FOR PUBLIC AWARENESS:

Explain:
- the problem
- why it matters
- possible consequences
- preventive measures
- recommended actions


FOR ANNOUNCEMENTS:

Clearly explain:
- what is being announced
- who is affected
- important details
- what action is required
- where people can get further information


MESSAGE STRUCTURE:

Use a professional public-communication structure.

Where appropriate, use:

• A short title or heading
• A brief introduction
• Explanation of the situation
• Possible consequences / risks
• Important instructions
• Additional precautions
• Contact or official guidance
• A final safety/reassurance statement

Use numbered points or bullet points when they make the
instructions easier to understand.

Do not make every message look identical.
The structure should depend on the campaign type.


DETAIL LEVEL:

Choose the appropriate length based on the campaign type.

For emergency alerts:
Keep the message short, direct, and action-oriented.

For announcements:
Provide enough detail to clearly explain the event or information.

For awareness messages:
Provide more explanation, context, consequences, and preventive advice.

Do not add unnecessary repetition or unrelated information.


LANGUAGE:

Write the ENTIRE final message naturally in:

{request.language}

Do not produce a word-by-word translation.

Use natural grammar, vocabulary and sentence structure appropriate
for the selected language.

If the selected language is Kannada, write naturally in Kannada.
If the selected language is Hindi, write naturally in Hindi.
If the selected language is Telugu, write naturally in Telugu.
If the selected language is Tamil, write naturally in Tamil.
If the selected language is Malayalam, write naturally in Malayalam.


ACCURACY:

Do not invent:
- government orders
- statistics
- emergency numbers
- locations
- dates
- official announcements
- specific authorities

unless they are provided in the campaign brief.

If specific information is not provided, use general safe guidance.


FINAL OUTPUT:

Generate ONLY the final communication message.

Do NOT mention:
- these instructions
- campaign templates
- audience instructions
- prompt
- AI
- Gemini
- internal processing
- requested tone

The result must look like an official, professional,
human-readable public communication that can be sent after
human review.
"""

    # Call Gemini
    try:
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=gemini_prompt
        )
        generated_message = response.text.strip()

    except Exception as e:
        print("Gemini API Error:", e)

        generated_message = f"""
    Public Advisory

    {request.prompt.strip()}

    Please follow the instructions provided by the local authorities
    and take the necessary safety precautions.

    Stay safe and follow official updates.
    """.strip()

    # Translate if necessary
    final_message = translate_message(
        generated_message,
        request.language
    )

    # Tone analysis
    tone_result = check_tone(
        final_message,
        request.tone
    )

    return {
        "message": final_message,
        "message_type": request.message_type,
        "audience": request.audience,
        "tone": request.tone,
        "language": request.language,
        "tone_check": tone_result
    }
