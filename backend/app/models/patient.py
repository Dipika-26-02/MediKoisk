from pydantic import BaseModel, Field
from typing import Optional


class PatientDetails(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = Field(default=None, ge=0, le=120)
    gender: Optional[str] = None
    preferred_language: str = "English"


class MedicalHistory(BaseModel):
    chief_complaint: Optional[str] = None
    present_illness: Optional[str] = None
    past_medical_history: Optional[str] = None
    past_surgical_history: Optional[str] = None
    current_medications: list[str] = Field(default_factory=list)
    allergies: list[str] = Field(default_factory=list)
    family_history: Optional[str] = None
    personal_history: Optional[str] = None
    review_of_systems: Optional[str] = None


class AyushHistory(BaseModel):
    prakriti: Optional[str] = None
    vikriti: Optional[str] = None
    sara: Optional[str] = None
    samhanana: Optional[str] = None
    pramana: Optional[str] = None
    satmya: Optional[str] = None
    sattva: Optional[str] = None
    ahara_shakti: Optional[str] = None
    vyayama_shakti: Optional[str] = None
    vaya: Optional[str] = None

    ahara: Optional[str] = None
    vihara: Optional[str] = None

    agni: Optional[str] = None
    koshtha: Optional[str] = None
    nidana: Optional[str] = None
    samprapti: Optional[str] = None


class PatientCase(BaseModel):
    patient: PatientDetails
    medical_history: MedicalHistory
    ayush_history: Optional[AyushHistory] = None
    history_mode: str = "general"
    consent_given: bool = False


class ConversationSummaryRequest(BaseModel):
    messages: list[dict]
    preferred_language: str = "English"
    history_mode: str = "general"


class PatientSummary(BaseModel):
    patient: PatientDetails
    medical_history: MedicalHistory
    ayush_history: Optional[AyushHistory] = None

    history_mode: str = "general"
    source: str = "AI conversation"
    verification_status: str = "pending"
    patient_confirmed: bool = False
    consent_given: bool = False