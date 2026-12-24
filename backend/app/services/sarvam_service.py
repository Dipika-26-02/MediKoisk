
import os
import json
import httpx
from dotenv import load_dotenv

load_dotenv()

SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text"
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"
SARVAM_CHAT_URL = "https://api.sarvam.ai/v2/chat/completions"


def get_headers():
    if not SARVAM_API_KEY:
        raise ValueError("SARVAM_API_KEY is missing in .env")

    return {
        "api-subscription-key": SARVAM_API_KEY
    }


async def transcribe_audio(audio_file, language_code="unknown"):
    headers = get_headers()

    files = {
        "file": (
            "patient-audio.webm",
            audio_file.file,
            "audio/webm"
        )
    }

    data = {
        "model": "saaras:v4",
        "language_code": language_code
    }

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            SARVAM_STT_URL,
            headers=headers,
            files=files,
            data=data
        )

        response.raise_for_status()
        return response.json()


async def generate_speech(text, language_code="en-IN"):
    headers = get_headers()

    payload = {
        "text": text,
        "language_code": language_code,
        "speaker": "shubh_enhi_ads",
        "model": "bulbul:v4-flash"
    }

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            SARVAM_TTS_URL,
            headers=headers,
            json=payload
        )

        response.raise_for_status()
        return response.json()


async def chat_with_agent(messages):
    headers = get_headers()

    payload = {
        "model": "sarvam-105b-conversations",
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are MediKiosk, a multilingual patient intake assistant. "
                    "Ask one simple question at a time. Collect patient details "
                    "such as name, age, main concern, duration and relevant history. "
                    "Never diagnose or prescribe medicines. Never invent patient "
                    "information. If an emergency is described, advise immediate "
                    "help from medical professionals. Keep responses short and "
                    "use the patient's language. Summaries must be reviewed by "
                    "a healthcare professional."
                )
            },
            *messages
        ],
        "max_tokens": 300,
        "temperature": 0.3
    }

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            SARVAM_CHAT_URL,
            headers=headers,
            json=payload
        )

        response.raise_for_status()
        result = response.json()

        return result["choices"][0]["message"]["content"]


async def extract_patient_summary(messages, history_mode="general"):
    headers = get_headers()

    if history_mode not in ["general", "ayush"]:
        history_mode = "general"

    system_prompt = """
You are MediKiosk's patient information extraction assistant.

Extract information ONLY from the supplied conversation.

Return ONLY valid JSON with this exact structure:

{
  "patient": {
    "name": null,
    "age": null,
    "gender": null,
    "preferred_language": "English"
  },
  "medical_history": {
    "chief_complaint": null,
    "present_illness": null,
    "past_medical_history": null,
    "past_surgical_history": null,
    "current_medications": [],
    "allergies": [],
    "family_history": null,
    "personal_history": null,
    "review_of_systems": null
  },
  "history_mode": "general",
  "ayush_history": null
}

If the requested history mode is AYUSH, use this structure
for ayush_history instead of null:

{
  "prakriti": null,
  "vikriti": null,
  "sara": null,
  "samhanana": null,
  "pramana": null,
  "satmya": null,
  "sattva": null,
  "ahara_shakti": null,
  "vyayama_shakti": null,
  "vaya": null,
  "ahara": null,
  "vihara": null,
  "agni": null,
  "koshtha": null,
  "nidana": null,
  "samprapti": null
}

IMPORTANT RULES:

1. Never invent, assume, or guess information.
2. Use null for unavailable information.
3. Use empty arrays when medication or allergy information is unavailable.
4. Do not provide diagnoses or treatment recommendations.
5. Preserve the patient's reported information.
6. Do not treat AI assistant messages as patient-confirmed facts.
7. Dashavidha Pariksha values must not be clinically inferred by AI.
8. If a parameter requires an Ayurvedic practitioner's assessment
   and the patient has not provided a confirmed value, use null.
9. Ahara means dietary habits; Vihara means lifestyle and daily routine.
10. Do not convert an unanswered question into a confirmed fact.
11. Return JSON only, without Markdown.
"""

    user_content = {
        "history_mode": history_mode,
        "conversation": messages
    }

    payload = {
        "model": "sarvam-105b-conversations",
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": json.dumps(user_content, ensure_ascii=False)
            }
        ],
        "max_tokens": 1600,
        "temperature": 0
    }

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            SARVAM_CHAT_URL,
            headers=headers,
            json=payload
        )

        response.raise_for_status()
        result = response.json()

        content = result["choices"][0]["message"]["content"]

        return json.loads(content)