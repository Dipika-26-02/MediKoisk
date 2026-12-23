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


class PatientCase(BaseModel):
    patient: PatientDetails
    medical_history: MedicalHistory
    consent_given: bool = False


class ConversationSummaryRequest(BaseModel):
    messages: list[dict]
    preferred_language: str = "English"


class PatientSummary(BaseModel):
    patient: PatientDetails
    medical_history: MedicalHistory

    source: str = "AI conversation"
    verification_status: str = "pending"
    patient_confirmed: bool = False
    consent_given: bool = False