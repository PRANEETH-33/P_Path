"""
Unit tests for Resume Parser
"""
import pytest
from app.parser import ResumeParser
from app.utils import extract_email, extract_phone, clean_text


@pytest.fixture
def parser():
    """Initialize parser for tests"""
    return ResumeParser()


def test_extract_email():
    """Test email extraction"""
    text = "Contact me at john.doe@example.com or jane@test.org"
    email = extract_email(text)
    assert email == "john.doe@example.com"


def test_extract_phone():
    """Test phone extraction"""
    texts = [
        "+1-234-567-8900",
        "(234) 567-8900",
        "234-567-8900",
        "Call me at +12345678900"
    ]
    for text in texts:
        phone = extract_phone(text)
        assert phone is not None


def test_clean_text():
    """Test text cleaning"""
    dirty_text = "Resume    \n\n\rJohn Doe\r\nPage 1 of 2\nConfidential"
    cleaned = clean_text(dirty_text)
    assert "Page 1 of 2" not in cleaned
    assert "Confidential" not in cleaned
    assert "  " not in cleaned  # No double spaces


def test_parser_initialization(parser):
    """Test parser initializes with spaCy model"""
    assert parser.nlp is not None
    assert parser.stopwords is not None


def test_parse_basic_resume(parser):
    """Test parsing a basic resume"""
    resume_text = """
    John Doe
    john.doe@example.com | +1-234-567-8900
    San Francisco, CA
    
    EDUCATION
    Bachelor of Science in Computer Science
    Stanford University, 2010-2014
    
    EXPERIENCE
    Senior Software Engineer
    Tech Corp, Jan 2018 - Present
    • Led team of 5 engineers
    • Improved performance by 40%
    
    SKILLS
    Python, JavaScript, React, Django, PostgreSQL, Docker, AWS
    """
    
    result = parser.parse(resume_text)
    
    # Check structure
    assert "candidate" in result
    assert "education" in result
    assert "experience" in result
    assert "skills" in result
    
    # Check candidate info
    candidate = result["candidate"]
    assert candidate["name"] == "John Doe"
    assert candidate["email"] == "john.doe@example.com"
    assert "+1-234-567-8900" in str(candidate["phone"])


def test_extract_candidate_info(parser):
    """Test candidate information extraction"""
    text = """
    Jane Smith
    jane.smith@gmail.com
    (555) 123-4567
    New York, NY
    linkedin.com/in/janesmith
    github.com/janesmith
    """
    
    doc = parser.nlp(text)
    info = parser._extract_candidate_info(text, doc)
    
    assert info["email"] == "jane.smith@gmail.com"
    assert info["phone"] is not None


def test_extract_skills(parser):
    """Test skill extraction"""
    text = "Experienced in Python, Django, React, PostgreSQL, Docker, AWS, and Kubernetes"
    doc = parser.nlp(text)
    
    skills = parser._extract_skills(text, doc)
    
    assert len(skills) > 0
    skill_names = [s["skill_name"] for s in skills]
    assert any("Python" in name for name in skill_names)


def test_text_extraction_from_bytes(parser):
    """Test text extraction from file content"""
    # Test TXT
    txt_content = b"This is a test resume"
    text = parser.extract_text_from_file(txt_content, ".txt")
    assert "test resume" in text


def test_calculate_duration(parser):
    """Test duration calculation"""
    duration = parser._calculate_duration("Jan 2020", "Dec 2022")
    assert duration == 35  # 35 months (2 years 11 months)
    
    duration_present = parser._calculate_duration("Jan 2020", "Present")
    assert duration_present > 0


def test_categorize_skill(parser):
    """Test skill categorization"""
    assert parser._categorize_skill("Python") == "programming"
    assert parser._categorize_skill("React") == "web_development"
    assert parser._categorize_skill("PostgreSQL") == "database"
    assert parser._categorize_skill("Docker") == "cloud"
    assert parser._categorize_skill("Unknown Skill") == "other"


def test_empty_resume(parser):
    """Test parsing empty or minimal resume"""
    result = parser.parse("")
    assert result["candidate"] is not None
    assert isinstance(result["education"], list)
    assert isinstance(result["experience"], list)
    assert isinstance(result["skills"], list)


def test_malformed_dates(parser):
    """Test handling of malformed dates"""
    text = """
    EXPERIENCE
    Software Engineer
    Company XYZ, Invalid Date - Bad Date
    """
    result = parser.parse(text)
    # Should not crash, may have empty or partial data
    assert result is not None


def test_special_characters(parser):
    """Test handling special characters in resume"""
    text = "Skills: C++, C#, ASP.NET, Node.js, Vue.js"
    result = parser.parse(text)
    assert result is not None
    # Should handle special chars in skills


def test_multiple_emails(parser):
    """Test handling multiple emails"""
    text = "Contact: primary@example.com or secondary@test.com"
    email = extract_email(text)
    assert email in ["primary@example.com", "secondary@test.com"]


@pytest.mark.parametrize("phone_format", [
    "+1-234-567-8900",
    "(234) 567-8900",
    "234.567.8900",
    "2345678900"
])
def test_various_phone_formats(phone_format):
    """Test various phone number formats"""
    phone = extract_phone(phone_format)
    assert phone is not None


def test_extract_education_section(parser):
    """Test education section extraction"""
    text = """
    EDUCATION
    Master of Science in Data Science
    MIT, 2018-2020
    
    Bachelor of Engineering
    UC Berkeley, 2014-2018
    """
    result = parser.parse(text)
    education = result["education"]
    
    assert len(education) >= 1
    if education:
        assert any("Master" in edu.get("degree", "") for edu in education)


def test_extract_experience_section(parser):
    """Test experience section extraction"""
    text = """
    EXPERIENCE
    
    Lead Developer
    ABC Technologies, Mar 2020 - Present
    • Managed team of 10 developers
    • Increased revenue by 50%
    
    Junior Developer
    XYZ Corp, Jan 2018 - Feb 2020
    • Developed features
    • Fixed bugs
    """
    result = parser.parse(text)
    experience = result["experience"]
    
    assert len(experience) >= 1
    if experience:
        assert any(exp.get("duration_months", 0) > 0 for exp in experience)
