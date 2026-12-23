from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
import httpx

from backend.app.services.sarvam_service import (
    transcribe_audio,
    generate_speech,
    chat_with_agent
)

router = APIRouter(prefix="/voice", tags=["Voice Agent"])


class SpeechRequest(BaseModel):
    text: str
    language_code: str = "en-IN"


class ChatRequest(BaseModel):
    messages: list[dict]


@router.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language_code: str = Form("unknown")
):
    try:
        result = await transcribe_audio(audio, language_code)

        return {
            "success": True,
            "transcript": result.get("transcript"),
            "language_code": result.get("language_code")
        }

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Sarvam API Error: {error.response.text}"
        )

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/speak")
async def speak(request: SpeechRequest):
    try:
        result = await generate_speech(
            request.text,
            request.language_code
        )

        return {
            "success": True,
            "audio": result.get("audios"),
            "request_id": result.get("request_id")
        }

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Speech generation failed: {str(error)}"
        )


@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        reply = await chat_with_agent(request.messages)

        return {
            "success": True,
            "reply": reply
        }

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Sarvam Chat Error: {error.response.text}"
        )

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))