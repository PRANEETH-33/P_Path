"""
Unit tests for Resume Evaluator
"""
import pytest
from app.evaluator import ResumeEvaluator
from app.schemas import JobDescription, Scores


@pytest.fixture
def evaluator():
    """Initialize evaluator for tests"""
    return ResumeEvaluator()


@pytest.fixture
def sample_parsed_data():
    """Sample parsed resume data"""
    return {
        "candidate": {
            "name": "John Doe",
            "email": "john@example.com",
            "phone": "+1-234-567-8900",
            "location": "San Francisco",
            "linkedin": None,
            "github": None
        },
        "education": [
            {
                "degree": "Bachelor of Science in Computer Science",
                "institution": "Stanford University",
                "start_year": 2010,
                "end_year": 2014
            }
        ],
        "experience": [
            {
                "title": "Senior Software Engineer",
                "company": "Tech Corp",
                "start_date": "Jan 2018",
                "end_date": "Present",
                "duration_months": 72,
                "bullets": ["Led team", "Improved performance"]
            }
        ],
        "skills": [
            {"skill_name": "Python", "extracted_variants": ["Python"], "confidence": 0.95, "category": "programming"},
            {"skill_name": "Django", "extracted_variants": ["Django"], "confidence": 0.9, "category": "web_development"},
            {"skill_name": "PostgreSQL", "extracted_variants": ["PostgreSQL"], "confidence": 0.9, "category": "database"},
            {"skill_name": "Docker", "extracted_variants": ["Docker"], "confidence": 0.85, "category": "cloud"}
        ]
    }


@pytest.fixture
def sample_job_description():
    """Sample job description"""
    return JobDescription(
        title="Senior Python Developer",
        required_skills=["Python", "Django", "PostgreSQL"],
        preferred_skills=["Docker", "AWS"],
        experience_years=5,
        education_level="Bachelor"
    )


def test_evaluator_initialization(evaluator):
    """Test evaluator initializes with config"""
    assert evaluator.config is not None
    assert "skill_weight" in evaluator.config
    assert "experience_weight" in evaluator.config
    assert "education_weight" in evaluator.config


def test_evaluate_with_job_description(evaluator, sample_parsed_data, sample_job_description):
    """Test evaluation against job description"""
    result = evaluator.evaluate(sample_parsed_data, sample_job_description)
    
    # Check structure
    assert "candidate" in result
    assert "skill_match" in result
    assert "scores" in result
    assert "summary" in result
    assert "warnings" in result
    
    # Check skill match
    skill_match = result["skill_match"]
    assert "Python" in skill_match.required_matched
    assert "Django" in skill_match.required_matched
    assert "PostgreSQL" in skill_match.required_matched
    assert skill_match.score > 0
    
    # Check scores
    scores = result["scores"]
    assert 0 <= scores.skill_score <= 100
    assert 0 <= scores.experience_score <= 100
    assert 0 <= scores.education_score <= 100
    assert 0 <= scores.overall_score <= 100


def test_evaluate_without_job_description(evaluator, sample_parsed_data):
    """Test baseline evaluation without job description"""
    result = evaluator.evaluate(sample_parsed_data, None)
    
    assert result["skill_match"] is None
    assert result["scores"] is not None
    assert result["scores"].overall_score > 0


def test_skill_matching(evaluator, sample_parsed_data, sample_job_description):
    """Test skill matching logic"""
    skill_match, skill_score = evaluator._evaluate_skills(
        sample_parsed_data["skills"],
        sample_job_description
    )
    
    assert len(skill_match.required_matched) == 3  # All required matched
    assert len(skill_match.required_missing) == 0
    assert "Docker" in skill_match.preferred_matched
    assert skill_score >= 70  # Should be high


def test_experience_scoring(evaluator, sample_parsed_data, sample_job_description):
    """Test experience scoring"""
    score = evaluator._evaluate_experience(
        sample_parsed_data["experience"],
        sample_job_description
    )
    
    # 72 months = 6 years, required = 5 years, should be 100
    assert score == 100.0


def test_experience_scoring_partial(evaluator):
    """Test partial experience scoring"""
    experience = [{"duration_months": 24}]  # 2 years
    job_desc = JobDescription(
        title="Developer",
        experience_years=5
    )
    
    score = evaluator._evaluate_experience(experience, job_desc)
    assert 30 < score < 50  # 2/5 = 40%


def test_education_scoring_exact_match(evaluator, sample_parsed_data, sample_job_description):
    """Test education scoring with exact match"""
    score = evaluator._evaluate_education(
        sample_parsed_data["education"],
        sample_job_description
    )
    
    assert score == 100.0  # Bachelor matches Bachelor


def test_education_scoring_higher(evaluator):
    """Test education scoring when candidate has higher degree"""
    education = [{"degree": "Master of Science"}]
    job_desc = JobDescription(
        title="Developer",
        education_level="Bachelor"
    )
    
    score = evaluator._evaluate_education(education, job_desc)
    assert score == 100.0  # Master > Bachelor


def test_education_scoring_lower(evaluator):
    """Test education scoring when candidate has lower degree"""
    education = [{"degree": "Associate Degree"}]
    job_desc = JobDescription(
        title="Senior Developer",
        education_level="Bachelor"
    )
    
    score = evaluator._evaluate_education(education, job_desc)
    assert score < 100.0


def test_baseline_skill_score(evaluator):
    """Test baseline skill scoring"""
    skills = [
        {"skill_name": "Python", "confidence": 0.9},
        {"skill_name": "JavaScript", "confidence": 0.85},
        {"skill_name": "React", "confidence": 0.8}
    ]
    
    score = evaluator._baseline_skill_score(skills)
    assert score > 0
    assert score <= 100


def test_baseline_experience_score(evaluator):
    """Test baseline experience scoring"""
    experience = [
        {"duration_months": 48},  # 4 years
        {"duration_months": 24}   # 2 years
    ]
    
    score = evaluator._baseline_experience_score(experience)
    assert score == 60.0  # 6 years * 10


def test_baseline_education_score(evaluator):
    """Test baseline education scoring"""
    education = [{"degree": "Master of Science"}]
    score = evaluator._baseline_education_score(education)
    assert score == 90.0  # Master's degree


def test_summary_generation(evaluator, sample_parsed_data, sample_job_description):
    """Test summary generation"""
    result = evaluator.evaluate(sample_parsed_data, sample_job_description)
    summary = result["summary"]
    
    assert "John Doe" in summary
    assert "years" in summary.lower()
    assert len(summary) > 50  # Reasonable length


def test_warnings_generation_missing_contact(evaluator):
    """Test warnings for missing contact info"""
    data = {
        "candidate": {"name": "Test", "email": None, "phone": None},
        "education": [],
        "experience": [],
        "skills": []
    }
    
    result = evaluator.evaluate(data, None)
    warnings = result["warnings"]
    
    assert any("email" in w.lower() for w in warnings)
    assert any("phone" in w.lower() for w in warnings)
    assert any("education" in w.lower() for w in warnings)


def test_warnings_missing_skills(evaluator, sample_parsed_data):
    """Test warnings for missing required skills"""
    job_desc = JobDescription(
        title="Developer",
        required_skills=["Python", "Java", "C++", "Rust"],  # Missing Java, C++, Rust
        preferred_skills=[]
    )
    
    result = evaluator.evaluate(sample_parsed_data, job_desc)
    warnings = result["warnings"]
    
    assert any("missing" in w.lower() and "required" in w.lower() for w in warnings)


def test_fuzzy_skill_matching(evaluator):
    """Test fuzzy skill matching"""
    candidate_skills = [
        {"skill_name": "python", "confidence": 0.9},
        {"skill_name": "javascript", "confidence": 0.9}
    ]
    
    job_desc = JobDescription(
        title="Developer",
        required_skills=["Python", "JavaScript"],  # Different case
        preferred_skills=[]
    )
    
    skill_match, score = evaluator._evaluate_skills(candidate_skills, job_desc)
    
    # Should match despite case difference
    assert len(skill_match.required_matched) == 2
    assert score > 50


def test_overall_score_calculation(evaluator, sample_parsed_data, sample_job_description):
    """Test overall score calculation with weights"""
    result = evaluator.evaluate(sample_parsed_data, sample_job_description)
    scores = result["scores"]
    
    # Verify weighted calculation
    expected = (
        scores.skill_score * 0.50 +
        scores.experience_score * 0.30 +
        scores.education_score * 0.20
    )
    
    assert abs(scores.overall_score - expected) < 0.1  # Allow small float difference


def test_empty_skills_list(evaluator):
    """Test handling empty skills"""
    score = evaluator._baseline_skill_score([])
    assert score == 0.0


def test_empty_experience_list(evaluator):
    """Test handling empty experience"""
    score = evaluator._baseline_experience_score([])
    assert score == 0.0


def test_custom_config(evaluator):
    """Test custom configuration"""
    custom_config = {
        "skill_weight": 0.60,
        "experience_weight": 0.25,
        "education_weight": 0.15,
        "fuzzy_threshold": 90
    }
    
    evaluator_custom = ResumeEvaluator(config=custom_config)
    assert evaluator_custom.config["skill_weight"] == 0.60
    assert evaluator_custom.config["fuzzy_threshold"] == 90


@pytest.mark.parametrize("years,expected_score", [
    (0, 0.0),
    (2, 40.0),  # 2/5 * 100 = 40
    (5, 100.0),
    (10, 100.0)
])
def test_experience_score_variations(evaluator, years, expected_score):
    """Test experience scoring with various years"""
    experience = [{"duration_months": years * 12}]
    job_desc = JobDescription(title="Dev", experience_years=5)
    
    score = evaluator._evaluate_experience(experience, job_desc)
    assert score == expected_score
