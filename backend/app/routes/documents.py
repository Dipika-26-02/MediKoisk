import os
import io
import time
import zipfile
import urllib.request

from dotenv import load_dotenv
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from sarvamai import SarvamAI

load_dotenv()

router = APIRouter(prefix="/documents", tags=["Document Scanning"])


@router.post("/scan")
async def scan_document(
    file: UploadFile = File(...),
    language: str = Form("hi-IN")
):
    allowed = [".pdf", ".png", ".jpg", ".jpeg", ".tiff"]
    extension = os.path.splitext(file.filename or "")[1].lower()

    if extension not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, PNG, JPG and TIFF files are supported."
        )

    content = await file.read()

    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Please upload a file smaller than 20 MB."
        )

    api_key = os.getenv("SARVAM_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="SARVAM_API_KEY missing from .env"
        )

    try:
        client = SarvamAI(api_subscription_key=api_key)

        document_stream = io.BytesIO(content)

        job = client.doc_ai.parse(
            file=[(
                file.filename,
                document_stream,
                file.content_type or "application/octet-stream"
            )],
            language=language,
            output_format="md",
            content_type="mixed"
        )

        terminal = {
            "completed",
            "partially_completed",
            "failed",
            "rejected"
        }

        status = None

        for _ in range(30):
            status = client.doc_ai.get_status(job_id=job.job_id)

            if status.status in terminal:
                break

            time.sleep(2)

        if not status or status.status not in (
            "completed",
            "partially_completed"
        ):
            raise Exception(
                f"Document processing status: {getattr(status, 'status', 'timeout')}"
            )

        download = client.doc_ai.get_download_url(job_id=job.job_id)

        with urllib.request.urlopen(download.url) as response:
            zip_data = response.read()

        with zipfile.ZipFile(io.BytesIO(zip_data)) as archive:
            markdown_file = next(
                name for name in archive.namelist()
                if name.endswith(".md")
            )

            extracted_text = archive.read(
                markdown_file
            ).decode("utf-8")

        return {
            "success": True,
            "filename": file.filename,
            "extracted_text": extracted_text,
            "status": status.status
        }

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Document scanning failed: {str(error)}"
        )