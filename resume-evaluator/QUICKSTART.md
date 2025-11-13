# Resume Evaluator - Quick Start Guide

## 🚀 Fastest Way to Get Started

### Windows
```bash
cd resume-evaluator
.\run_dev.bat
```

### Linux/Mac
```bash
cd resume-evaluator
chmod +x run_dev.sh
./run_dev.sh
```

The script will:
1. Create virtual environment
2. Install all dependencies
3. Download spaCy and NLTK models
4. Create `.env` file
5. Start the server at http://localhost:8000

## 📝 Quick Test

### 1. Health Check
```bash
curl http://localhost:8000/health
```

### 2. Generate Auth Token
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```
Copy the output and add to `.env`:
```
API_AUTH_TOKEN=<your-generated-token>
```

### 3. Test Resume Evaluation
```bash
curl -X POST "http://localhost:8000/evaluate" \
  -H "Authorization: Bearer <your-token>" \
  -F 'resume_text=John Doe
john@example.com | +1-234-567-8900

EDUCATION
Bachelor of Science in Computer Science
MIT, 2014-2018

EXPERIENCE
Software Engineer
Google, Jan 2018 - Present
• Developed features
• Improved performance

SKILLS
Python, JavaScript, React, Django, PostgreSQL'
```

## 🐳 Docker Quick Start

```bash
# Build and run
docker-compose up --build

# Test
curl http://localhost:8000/health
```

## 📚 API Documentation

Once running, access:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🧪 Run Tests

```bash
# Activate venv first
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate  # Windows

# Run all tests
pytest

# With coverage
pytest --cov=app --cov-report=html
```

## 📦 Postman Collection

Import `postman_collection.json` into Postman:
1. Open Postman
2. File → Import
3. Select `postman_collection.json`
4. Update `auth_token` variable with your token
5. Test endpoints!

## 🔑 Important Files

- `.env` - Configuration (create from `.env.example`)
- `requirements.txt` - Python dependencies
- `app/main.py` - Main API entry point
- `tests/` - Unit and integration tests
- `postman_collection.json` - API test collection

## 🆘 Troubleshooting

### "spaCy model not found"
```bash
python -m spacy download en_core_web_sm
```

### "NLTK data not found"
```bash
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
```

### "Invalid token" error
1. Generate new token: `python -c "import secrets; print(secrets.token_urlsafe(32))"`
2. Update `.env` file
3. Restart server

## 📖 Next Steps

1. Read full [README.md](README.md) for detailed documentation
2. Review [API endpoints](#) in Swagger docs
3. Customize scoring weights in `app/evaluator.py`
4. Add custom skills in `app/skills_database.py`
5. Deploy with Docker for production

## 🎯 Example Use Cases

### 1. Basic Resume Screening
```python
import requests

response = requests.post(
    "http://localhost:8000/evaluate",
    headers={"Authorization": "Bearer your-token"},
    data={"resume_text": "...resume content..."}
)
print(response.json()["scores"]["overall_score"])
```

### 2. Job-Specific Evaluation
```python
job = {
    "title": "Senior Python Developer",
    "required_skills": ["Python", "Django", "PostgreSQL"],
    "preferred_skills": ["Docker", "AWS"],
    "experience_years": 5,
    "education_level": "Bachelor"
}

response = requests.post(
    "http://localhost:8000/evaluate",
    headers={"Authorization": "Bearer your-token"},
    files={"file": open("resume.pdf", "rb")},
    data={"job_description": json.dumps(job)}
)
```

## 🔗 Resources

- **Full Documentation**: [README.md](README.md)
- **Sample Resumes**: `tests/sample_resumes/`
- **API Tests**: `tests/test_api.py`
- **Postman Collection**: `postman_collection.json`

---

**Need Help?** Open an issue or check the full README for detailed guides.
