"""
Pydantic schemas for request/response models
"""
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime


class CandidateInfo(BaseModel):
    """Candidate contact and basic information"""
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None


class Education(BaseModel):
    """Education entry"""
    degree: str
    institution: str
    start_year: Optional[int] = None
    end_year: Optional[int] = None
    gpa: Optional[str] = None
    major: Optional[str] = None


class Experience(BaseModel):
    """Work experience entry"""
    title: str
    company: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    duration_months: Optional[int] = None
    bullets: List[str] = Field(default_factory=list)
    location: Optional[str] = None


class Skill(BaseModel):
    """Detected skill"""
    skill_name: str
    extracted_variants: List[str] = Field(default_factory=list)
    confidence: float = Field(ge=0.0, le=1.0)
    category: Optional[str] = None  # e.g., "programming", "framework", "tool"


class SkillMatch(BaseModel):
    """Skill matching results against job description"""
    required_matched: List[str] = Field(default_factory=list)
    required_missing: List[str] = Field(default_factory=list)
    preferred_matched: List[str] = Field(default_factory=list)
    preferred_missing: List[str] = Field(default_factory=list)
    score: float = Field(ge=0.0, le=100.0)


class Scores(BaseModel):
    """Evaluation scores"""
    skill_score: float = Field(ge=0.0, le=100.0)
    experience_score: float = Field(ge=0.0, le=100.0)
    education_score: float = Field(ge=0.0, le=100.0)
    overall_score: float = Field(ge=0.0, le=100.0)


class ResumeEvaluationResponse(BaseModel):
    """Main response model for resume evaluation"""
    candidate: CandidateInfo
    education: List[Education] = Field(default_factory=list)
    experience: List[Experience] = Field(default_factory=list)
    skills: List[Skill] = Field(default_factory=list)
    skill_match: Optional[SkillMatch] = None
    summary: str = ""
    scores: Scores
    raw_text: Optional[str] = None
    warnings: List[str] = Field(default_factory=list)
    processing_time_ms: Optional[float] = None


class JobDescription(BaseModel):
    """Job description input model"""
    title: str
    required_skills: List[str] = Field(default_factory=list)
    preferred_skills: List[str] = Field(default_factory=list)
    experience_years: Optional[int] = None
    education_level: Optional[str] = None  # e.g., "Bachelor's", "Master's", "PhD"
    description: Optional[str] = None


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    timestamp: str
    version: str
    spacy_model: str
    uptime_seconds: int


class ErrorResponse(BaseModel):
    """Error response model"""
    error: str
    detail: Optional[str] = None
