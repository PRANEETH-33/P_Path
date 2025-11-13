"""
Resume Evaluator Microservice - Main API
FastAPI-based REST service for resume parsing and evaluation
"""
from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, Header, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional, Dict, Any
import uvicorn
import os
import logging
from datetime import datetime

from .schemas import (
    ResumeEvaluationResponse,
    JobDescription,
    HealthResponse,
    ErrorResponse
)
from .parser import ResumeParser
from .evaluator import ResumeEvaluator
from .auth import verify_token
from .utils import setup_logging, mask_sensitive_data

# Setup structured logging
logger = setup_logging()

# Initialize FastAPI app
app = FastAPI(
    title="Resume Evaluator API",
    description="Extract structured data from resumes and evaluate candidate fit",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize parser and evaluator
parser = ResumeParser()
evaluator = ResumeEvaluator()


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        timestamp=datetime.utcnow().isoformat(),
        version="1.0.0",
        spacy_model=parser.nlp.meta.get("name", "unknown"),
        uptime_seconds=int((datetime.utcnow() - app.state.start_time).total_seconds())
    )


@app.post("/evaluate", response_model=ResumeEvaluationResponse)
async def evaluate_resume(
    file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    job_description: Optional[str] = Form(None),
    include_raw_text: bool = Form(False),
    authorization: str = Header(..., description="Bearer token")
):
    """
    Evaluate a resume against optional job description
    
    Args:
        file: Resume file (PDF, DOCX, TXT)
        resume_text: Plain text resume (alternative to file)
        job_description: JSON string of job requirements
        include_raw_text: Include raw extracted text in response
        authorization: Bearer token for authentication
    
    Returns:
        JSON with structured resume data and evaluation scores
    """
    # Verify authentication
    token = authorization.replace("Bearer ", "")
    if not verify_token(token):
        logger.warning("Unauthorized access attempt")
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    # Validate input
    if not file and not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Either 'file' or 'resume_text' must be provided"
        )
    
    try:
        # Extract text from file or use provided text
        if file:
            logger.info(f"Processing uploaded file: {mask_sensitive_data(file.filename)}")
            
            # Validate file type
            allowed_extensions = ['.pdf', '.docx', '.doc', '.txt']
            file_ext = os.path.splitext(file.filename)[1].lower()
            if file_ext not in allowed_extensions:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
                )
            
            # Read file content
            file_content = await file.read()
            extracted_text = parser.extract_text_from_file(file_content, file_ext)
        else:
            logger.info("Processing text resume")
            extracted_text = resume_text
        
        # Parse job description if provided
        job_data = None
        if job_description:
            import json
            try:
                job_data = JobDescription(**json.loads(job_description))
            except Exception as e:
                logger.error(f"Failed to parse job description: {str(e)}")
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid job description JSON: {str(e)}"
                )
        
        # Parse resume
        logger.info("Parsing resume with NLP")
        parsed_data = parser.parse(extracted_text)
        
        # Evaluate against job description
        evaluation_result = evaluator.evaluate(parsed_data, job_data)
        
        # Add raw text if requested
        if include_raw_text:
            evaluation_result["raw_text"] = extracted_text
        
        logger.info("Resume evaluation completed successfully")
        return ResumeEvaluationResponse(**evaluation_result)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing resume: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Error processing resume: {str(e)}"
        )


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal server error",
            detail=str(exc) if os.getenv("DEBUG", "false").lower() == "true" else "An error occurred"
        ).dict()
    )


@app.on_event("startup")
async def startup_event():
    """Initialize on startup"""
    app.state.start_time = datetime.utcnow()
    logger.info("Resume Evaluator API started successfully")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("Resume Evaluator API shutting down")


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("DEBUG", "false").lower() == "true",
        log_level=os.getenv("LOG_LEVEL", "info").lower()
    )
