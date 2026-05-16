import os
import shutil
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any

from models import ClaimResponse
from extractor import extract_text_from_pdf, extract_text_from_txt, extract_fields_from_text, identify_missing_fields
from router import route_claim

app = FastAPI(
    title="Autonomous Insurance Claims Processing Agent",
    description="API for processing and routing First Notice of Loss (FNOL) documents.",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/health")
def health_check():
    """Health check endpoint to verify API is running."""
    return {"status": "healthy"}

@app.post("/upload-claim", response_model=ClaimResponse)
async def upload_claim(file: UploadFile = File(...)):
    """
    Accepts FNOL document (TXT or PDF), extracts fields, validates, and routes the claim.
    """
    # 1. Save uploaded file temporarily
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not save file: {str(e)}")
        
    # 2. Extract text based on file format
    ext = file.filename.split(".")[-1].lower()
    text = ""
    if ext == "pdf":
        text = extract_text_from_pdf(file_location)
    elif ext == "txt":
        text = extract_text_from_txt(file_location)
    else:
        # Clean up
        if os.path.exists(file_location):
            os.remove(file_location)
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a PDF or TXT file.")

    # Clean up file after reading
    if os.path.exists(file_location):
        os.remove(file_location)

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the document.")

    # 3. Extract Fields using heuristic/regex approach
    extracted_fields = extract_fields_from_text(text)
    
    # 4. Validate missing mandatory fields
    missing_fields = identify_missing_fields(extracted_fields)
    
    # 5. Apply Routing Rules
    recommended_route, reasoning = route_claim(extracted_fields, missing_fields)
    
    # 6. Return Structured JSON Response
    return ClaimResponse(
        extractedFields=extracted_fields,
        missingFields=missing_fields,
        recommendedRoute=recommended_route,
        reasoning=reasoning
    )

@app.get("/")
def home():
    return {
        "message": "Autonomous Insurance Claims Processing Agent Running"
    }