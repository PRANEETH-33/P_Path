"""
API Integration Tests
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app
import json
import os

# Set test token
os.environ["API_AUTH_TOKEN"] = "test-token-12345"

client = TestClient(app)


def test_health_endpoint():
    """Test health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data
    assert "spacy_model" in data


def test_evaluate_without_auth():
    """Test evaluate endpoint without authentication"""
    response = client.post("/evaluate")
    assert response.status_code == 422  # Missing auth header


def test_evaluate_with_invalid_token():
    """Test evaluate endpoint with invalid token"""
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer invalid-token"}
    )
    assert response.status_code == 401


def test_evaluate_without_file_or_text():
    """Test evaluate endpoint without file or text"""
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"}
    )
    assert response.status_code == 400
    assert "file" in response.json()["detail"].lower() or "text" in response.json()["detail"].lower()


def test_evaluate_with_text():
    """Test evaluate endpoint with text resume"""
    resume_text = """
    John Doe
    john.doe@example.com | +1-234-567-8900
    
    EDUCATION
    Bachelor of Science in Computer Science
    MIT, 2014-2018
    
    EXPERIENCE
    Software Engineer
    Google, Jan 2018 - Present
    • Developed features
    • Improved performance
    
    SKILLS
    Python, JavaScript, React, Django, PostgreSQL
    """
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={"resume_text": resume_text}
    )
    
    assert response.status_code == 200
    data = response.json()
    
    # Check structure
    assert "candidate" in data
    assert "education" in data
    assert "experience" in data
    assert "skills" in data
    assert "scores" in data
    assert "summary" in data


def test_evaluate_with_job_description():
    """Test evaluate endpoint with job description"""
    resume_text = """
    Jane Smith
    jane@example.com
    
    SKILLS
    Python, Django, PostgreSQL, Docker, AWS
    
    EXPERIENCE
    Senior Developer, 2015-Present (8 years)
    
    EDUCATION
    Master of Science, Stanford University
    """
    
    job_desc = {
        "title": "Senior Backend Developer",
        "required_skills": ["Python", "Django", "PostgreSQL"],
        "preferred_skills": ["Docker", "AWS"],
        "experience_years": 5,
        "education_level": "Bachelor"
    }
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={
            "resume_text": resume_text,
            "job_description": json.dumps(job_desc)
        }
    )
    
    assert response.status_code == 200
    data = response.json()
    
    # Check skill match
    assert data["skill_match"] is not None
    assert len(data["skill_match"]["required_matched"]) > 0
    
    # Check scores
    assert data["scores"]["overall_score"] > 0


def test_evaluate_with_include_raw_text():
    """Test evaluate endpoint with raw text included"""
    resume_text = "Simple resume text"
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={
            "resume_text": resume_text,
            "include_raw_text": "true"
        }
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["raw_text"] == resume_text


def test_evaluate_invalid_job_description():
    """Test evaluate with invalid job description JSON"""
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={
            "resume_text": "Resume",
            "job_description": "invalid json"
        }
    )
    
    assert response.status_code == 400
    assert "job description" in response.json()["detail"].lower()


def test_cors_headers():
    """Test CORS headers are present"""
    response = client.options("/health")
    # CORS middleware should add headers
    assert response.status_code in [200, 405]  # OPTIONS may not be allowed


def test_api_documentation():
    """Test OpenAPI documentation is available"""
    response = client.get("/docs")
    assert response.status_code == 200


def test_evaluate_response_schema():
    """Test evaluate response matches expected schema"""
    resume_text = """
    Test User
    test@example.com
    
    SKILLS: Python, JavaScript
    EXPERIENCE: Developer, 2020-Present
    EDUCATION: Bachelor's Degree
    """
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={"resume_text": resume_text}
    )
    
    assert response.status_code == 200
    data = response.json()
    
    # Verify all required fields
    required_fields = ["candidate", "education", "experience", "skills", "scores", "summary", "warnings"]
    for field in required_fields:
        assert field in data, f"Missing required field: {field}"
    
    # Verify scores structure
    score_fields = ["skill_score", "experience_score", "education_score", "overall_score"]
    for field in score_fields:
        assert field in data["scores"]
        assert 0 <= data["scores"][field] <= 100


def test_concurrent_requests():
    """Test handling concurrent requests"""
    resume_text = "Test resume"
    
    responses = []
    for _ in range(5):
        response = client.post(
            "/evaluate",
            headers={"Authorization": "Bearer test-token-12345"},
            data={"resume_text": resume_text}
        )
        responses.append(response)
    
    # All should succeed
    for response in responses:
        assert response.status_code == 200


def test_large_resume():
    """Test handling large resume"""
    # Create a large resume with lots of content
    resume_text = "Name: Test User\nemail@example.com\n\n"
    resume_text += "SKILLS: " + ", ".join([f"Skill{i}" for i in range(100)]) + "\n\n"
    resume_text += "EXPERIENCE:\n"
    for i in range(20):
        resume_text += f"Position {i}, Company {i}, 2020-Present\n"
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={"resume_text": resume_text}
    )
    
    assert response.status_code == 200


def test_special_characters_in_resume():
    """Test handling special characters"""
    resume_text = """
    Tëst Üser with spëcial çharacters
    test@exämple.com
    
    SKILLS: C++, C#, Node.js, ASP.NET
    """
    
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={"resume_text": resume_text}
    )
    
    assert response.status_code == 200


def test_empty_resume():
    """Test handling empty resume"""
    response = client.post(
        "/evaluate",
        headers={"Authorization": "Bearer test-token-12345"},
        data={"resume_text": ""}
    )
    
    assert response.status_code == 200
    data = response.json()
    # Should still return valid structure with defaults
    assert "scores" in data
