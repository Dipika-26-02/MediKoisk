from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from backend.app.routes.documents import router as documents_router
from backend.app.models.patient import (
    PatientDetails,
    MedicalHistory,
    AyushHistory,
    PatientCase,
    ConversationSummaryRequest,
    PatientSummary
)
from backend.app.database import supabase


from backend.app.routes.voice import router as voice_router
from backend.app.services.sarvam_service import extract_patient_summary


app = FastAPI(
    title="MediKiosk API",
    description="AI-powered Patient Case-Taking System",
    version="1.0.0"
)



# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://medikioosk.netlify.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Voice Agent Routes
app.include_router(voice_router)
app.include_router(documents_router)


# HOME
@app.get("/")
def home():
    return {
        "message": "Welcome to MediKiosk Backend!",
        "status": "running"
    }


# HEALTH CHECK
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# EXISTING: SAVE PATIENT CASE
@app.post("/patient-cases")
def create_patient_case(case: PatientCase):

    if not case.consent_given:
        raise HTTPException(
            status_code=403,
            detail="Patient consent is required."
        )

    patient_data = {
        "patient_name": case.patient.name,
        "age": case.patient.age,
        "gender": case.patient.gender,
        "preferred_language": case.patient.preferred_language,
        "medical_history": case.medical_history.model_dump(),
        "consent_given": True
    }

    try:
        response = supabase.table("patient_cases").insert(
            patient_data
        ).execute()

        return {
            "message": "Patient case saved successfully!",
            "data": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# EXISTING: GET PATIENT CASES
@app.get("/patient-cases")
def get_patient_cases():

    try:
        response = (
            supabase
            .table("patient_cases")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "message": "Patient cases fetched successfully!",
            "data": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# NEW: GENERATE AI PATIENT SUMMARY PREVIEW
@app.post("/patient-cases/summary/preview")
async def preview_patient_summary(request: ConversationSummaryRequest):

    try:
        history_mode = request.history_mode

        extracted_data = await extract_patient_summary(
            request.messages,
            history_mode=history_mode
        )

        patient = PatientDetails(
            **extracted_data.get("patient", {})
        )

        medical_history = MedicalHistory(
            **extracted_data.get("medical_history", {})
        )

        ayush_data = extracted_data.get("ayush_history")

        ayush_history = None

        if history_mode == "ayush" and isinstance(ayush_data, dict):
            ayush_history = AyushHistory(**ayush_data)

        summary = PatientSummary(
            patient=patient,
            medical_history=medical_history,
            ayush_history=ayush_history,
            history_mode=history_mode,
            source="AI conversation",
            verification_status="pending patient review",
            patient_confirmed=False,
            consent_given=False
        )

        return {
            "success": True,
            "message": "Patient summary generated. Please review the information.",
            "summary": summary.model_dump()
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Patient summary generation failed: {str(e)}"
        )

# NEW: SAVE CONFIRMED AI SUMMARY
@app.post("/patient-cases/summary")
def save_patient_summary(summary: PatientSummary):

    if not summary.patient_confirmed:
        raise HTTPException(
            status_code=400,
            detail="Patient must review and confirm the summary."
        )

    if not summary.consent_given:
        raise HTTPException(
            status_code=403,
            detail="Patient consent is required."
        )

    # Existing general medical history
    medical_history_data = summary.medical_history.model_dump()

    # Store AYUSH information in the same JSON object
    medical_history_data["history_mode"] = summary.history_mode

    medical_history_data["ayush_history"] = (
        summary.ayush_history.model_dump()
        if summary.ayush_history
        else None
    )

    patient_data = {
        "patient_name": summary.patient.name,
        "age": summary.patient.age,
        "gender": summary.patient.gender,
        "preferred_language": summary.patient.preferred_language,
        "medical_history": medical_history_data,
        "consent_given": True
    }

    try:
        response = supabase.table("patient_cases").insert(
            patient_data
        ).execute()

        return {
            "success": True,
            "message": "Confirmed patient summary saved successfully!",
            "data": response.data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )