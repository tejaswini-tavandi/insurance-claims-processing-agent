# Autonomous Insurance Claims Processing Agent

This project is a production-style API built with FastAPI that processes First Notice of Loss (FNOL) documents (PDF or TXT). It extracts important insurance claim fields using NLP/heuristics, validates them, and routes the claim automatically.

## Requirements

Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Application

Start the FastAPI application using uvicorn:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`. You can explore the interactive API documentation at `http://localhost:8000/docs`.

## Endpoints

- `GET /health`: Health check endpoint.
- `POST /upload-claim`: Accepts a file (PDF or TXT) and returns a structured JSON containing extracted fields, missing fields, a recommended routing decision, and reasoning.

## Application Structure

- `main.py`: FastAPI endpoints and CORS configuration.
- `models.py`: Pydantic models for request/response validation.
- `extractor.py`: Logic for extracting text from PDFs and TXT files, and parsing the fields.
- `router.py`: Logic for determining routing (Fast-track, Manual Review, Investigation Flag, Specialist Queue).
