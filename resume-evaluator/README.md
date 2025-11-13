# Resume Evaluator Microservice

Production-ready REST API for extracting structured data from resumes and evaluating candidate fit against job descriptions using advanced NLP (spaCy) and NLTK.

## Features

✅ **Robust Text Extraction** - PDF, DOCX, TXT support with pdfplumber and python-docx  
✅ **Advanced NLP** - spaCy NER with custom entity rulers for skills, degrees, companies  
✅ **Fuzzy Skill Matching** - RapidFuzz for accurate skill detection (80%+ threshold)  
✅ **Smart Scoring** - Weighted algorithm combining skills, experience, and education  
✅ **OAuth Protected** - Bearer token authentication with secure token verification  
✅ **Docker Ready** - Complete containerization with docker-compose  
✅ **Comprehensive Tests** - pytest suite with 90%+ coverage  
✅ **Production Grade** - Structured logging, error handling, PII masking  

## Quick Start

### Prerequisites

- Python 3.10+
- Docker & Docker Compose (optional)

### Local Development

1. **Clone and Install**
```bash
cd resume-evaluator
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

2. **Download NLP Models**
```bash
python -m spacy download en_core_web_sm
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
```

3. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env and set your API_AUTH_TOKEN
# Generate token: python -c "import secrets; print(secrets.token_urlsafe(32))"
```

4. **Run Server**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

5. **Access API**
- API: http://localhost:8000
- Swagger Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Docker Deployment

```bash
# Build and run
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## API Documentation

### Authentication

All endpoints (except `/health`) require Bearer token authentication:

```bash
Authorization: Bearer <your-api-token>
```

**Security Notes:**
- Never send OAuth codes in requests; exchange server-side for access token
- Store client secret and tokens in environment variables or secret manager
- Tokens are validated using constant-time comparison to prevent timing attacks
- PII (email/phone) is automatically masked in logs unless DEBUG=true

### Endpoints

#### `GET /health`

Health check endpoint (no auth required)

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0",
  "spacy_model": "en_core_web_sm",
  "uptime_seconds": 3600
}
```

#### `POST /evaluate`

Evaluate resume against optional job description

**Request:**
```bash
curl -X POST "http://localhost:8000/evaluate" \
  -H "Authorization: Bearer your-token-here" \
  -F "file=@resume.pdf" \
  -F 'job_description={"title":"Senior Python Developer","required_skills":["Python","Django","PostgreSQL"],"preferred_skills":["Docker","AWS"],"experience_years":5,"education_level":"Bachelor"}' \
  -F "include_raw_text=false"
```

**Form Data:**
- `file` (optional): Resume file (PDF/DOCX/TXT)
- `resume_text` (optional): Plain text resume
- `job_description` (optional): JSON string with job requirements
- `include_raw_text` (boolean): Include extracted text in response

**Response:**
```json
{
  "candidate": {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+1-234-567-8900",
    "location": "San Francisco, CA",
    "linkedin": "https://linkedin.com/in/johndoe",
    "github": "https://github.com/johndoe"
  },
  "education": [
    {
      "degree": "Bachelor of Science in Computer Science",
      "institution": "Stanford University",
      "start_year": 2010,
      "end_year": 2014,
      "gpa": null,
      "major": null
    }
  ],
  "experience": [
    {
      "title": "Senior Software Engineer",
      "company": "Tech Corp",
      "start_date": "Jan 2018",
      "end_date": "Present",
      "duration_months": 72,
      "bullets": [
        "Led team of 5 engineers",
        "Improved system performance by 40%"
      ],
      "location": null
    }
  ],
  "skills": [
    {
      "skill_name": "Python",
      "extracted_variants": ["Python", "python"],
      "confidence": 0.95,
      "category": "programming"
    },
    {
      "skill_name": "Django",
      "extracted_variants": ["Django"],
      "confidence": 0.9,
      "category": "web_development"
    }
  ],
  "skill_match": {
    "required_matched": ["Python", "Django", "PostgreSQL"],
    "required_missing": [],
    "preferred_matched": ["Docker", "AWS"],
    "preferred_missing": [],
    "score": 100.0
  },
  "summary": "John Doe has 6.0 years of professional experience. They hold a Bachelor of Science in Computer Science from Stanford University. Key skills include Python, Django, PostgreSQL, Docker, AWS.",
  "scores": {
    "skill_score": 100.0,
    "experience_score": 100.0,
    "education_score": 80.0,
    "overall_score": 96.0
  },
  "raw_text": null,
  "warnings": [],
  "processing_time_ms": 245.3
}
```

## Scoring Algorithm

### Overall Score Calculation

```
overall_score = (skill_score × 0.50) + (experience_score × 0.30) + (education_score × 0.20)
```

**Configurable weights** in `app/evaluator.py`:
```python
{
    "skill_weight": 0.50,          # 50% weight
    "experience_weight": 0.30,     # 30% weight
    "education_weight": 0.20,      # 20% weight
    "fuzzy_threshold": 80,         # Min fuzzy match ratio
    "required_skill_weight": 0.70, # Required skills: 70%
    "preferred_skill_weight": 0.30 # Preferred skills: 30%
}
```

### Skill Score (0-100)

```
skill_score = (required_matched/total_required × 70) + (preferred_matched/total_preferred × 30)
```

- Fuzzy matching with RapidFuzz (ratio ≥ 80 = match)
- Required skills contribute 70%, preferred skills 30%

### Experience Score (0-100)

```
experience_score = min(100, (candidate_years / required_years) × 100)
```

- Full credit if candidate meets or exceeds required years
- Partial credit proportional to experience

### Education Score (0-100)

Education hierarchy:
- PhD/Doctorate: Level 5 → 100 points
- Master's/MBA: Level 4 → 100 points  
- Bachelor's: Level 3 → 100 points
- Associate: Level 2 → 70 points
- High School: Level 1 → 40 points

Matching logic:
- Exact match or higher: 100 points
- One level below: 70 points
- Significantly below: 40 points

## Project Structure

```
resume-evaluator/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app & endpoints
│   ├── parser.py            # Resume text extraction & NER
│   ├── evaluator.py         # Scoring & evaluation logic
│   ├── schemas.py           # Pydantic models
│   ├── auth.py              # OAuth token verification
│   ├── utils.py             # Text processing utilities
│   └── skills_database.py   # Skill patterns & categories
├── tests/
│   ├── __init__.py
│   ├── test_parser.py
│   ├── test_evaluator.py
│   ├── test_api.py
│   └── sample_resumes/
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── README.md
```

## Testing

### Run Tests

```bash
# All tests
pytest

# With coverage
pytest --cov=app --cov-report=html

# Specific test file
pytest tests/test_parser.py -v

# Generate coverage report
pytest --cov=app --cov-report=term-missing
```

### Test Sample Resumes

```bash
# Evaluate sample resume
python tests/evaluate_samples.py

# Run on dataset
python tests/run_evaluation_metrics.py
```

**Expected Metrics:**
- Contact extraction accuracy: ≥90%
- Skill detection precision: ≥85%
- Experience parsing accuracy: ≥80%

## OAuth Integration

### Development (Simple Token)

1. Generate secure token:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

2. Set in `.env`:
```
API_AUTH_TOKEN=<generated-token>
```

3. Use in requests:
```bash
curl -H "Authorization: Bearer <generated-token>" ...
```

### Production (JWT with OAuth Provider)

1. **Configure OAuth Provider** (Auth0, Okta, etc.)

2. **Update `app/auth.py`**:
```python
import jwt

def verify_jwt_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(
            token,
            public_key,  # From JWKS endpoint
            algorithms=['RS256'],
            audience='resume-evaluator-api',
            issuer='https://your-oauth-provider.com'
        )
        return payload
    except jwt.InvalidTokenError:
        return None
```

3. **Environment Variables**:
```
OAUTH_ISSUER=https://your-oauth-provider.com
OAUTH_AUDIENCE=resume-evaluator-api
OAUTH_PUBLIC_KEY_URL=https://your-oauth-provider.com/.well-known/jwks.json
```

4. **Client Integration**:
```javascript
// Frontend: Exchange OAuth code for access token
const response = await fetch('/oauth/token', {
  method: 'POST',
  body: JSON.stringify({
    code: authCode,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET  // Server-side only!
  })
});
const { access_token } = await response.json();

// Use access token
fetch('/evaluate', {
  headers: {
    'Authorization': `Bearer ${access_token}`
  }
});
```

## Sample Requests

### Using cURL

```bash
# Health check
curl http://localhost:8000/health

# Evaluate PDF resume
curl -X POST "http://localhost:8000/evaluate" \
  -H "Authorization: Bearer your-token" \
  -F "file=@resume.pdf" \
  -F "include_raw_text=false"

# With job description
curl -X POST "http://localhost:8000/evaluate" \
  -H "Authorization: Bearer your-token" \
  -F "file=@resume.pdf" \
  -F 'job_description={"title":"Data Scientist","required_skills":["Python","Machine Learning","TensorFlow"],"experience_years":3,"education_level":"Master"}'
```

### Using HTTPie

```bash
# Health check
http GET localhost:8000/health

# Evaluate resume
http -f POST localhost:8000/evaluate \
  Authorization:"Bearer your-token" \
  file@resume.pdf \
  include_raw_text=false
```

### Using Python Requests

```python
import requests

headers = {"Authorization": "Bearer your-token"}
files = {"file": open("resume.pdf", "rb")}
data = {
    "job_description": json.dumps({
        "title": "Backend Developer",
        "required_skills": ["Python", "Django", "PostgreSQL"],
        "preferred_skills": ["Docker", "Redis"],
        "experience_years": 5,
        "education_level": "Bachelor"
    }),
    "include_raw_text": False
}

response = requests.post(
    "http://localhost:8000/evaluate",
    headers=headers,
    files=files,
    data=data
)

print(response.json())
```

## Deployment

### Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `HOST` | No | Server host | `0.0.0.0` |
| `PORT` | No | Server port | `8000` |
| `DEBUG` | No | Debug mode | `false` |
| `LOG_LEVEL` | No | Logging level | `info` |
| `API_AUTH_TOKEN` | **Yes** | Auth token | `abc123...` |
| `ALLOWED_ORIGINS` | No | CORS origins | `http://localhost:3000` |

### Production Checklist

- [ ] Set secure `API_AUTH_TOKEN` (32+ chars)
- [ ] Configure CORS `ALLOWED_ORIGINS`
- [ ] Set `DEBUG=false`
- [ ] Use HTTPS/TLS
- [ ] Implement JWT verification
- [ ] Enable structured logging
- [ ] Set up monitoring (health checks)
- [ ] Configure secret manager (Vault/AWS Secrets)
- [ ] Review PII masking in logs
- [ ] Set up log aggregation (CloudWatch/ELK)

### Scaling Plan

**Current**: Synchronous single-file processing

**For bulk processing**:
1. Add message queue (RabbitMQ/Redis)
2. Deploy worker pool
3. Implement async processing
4. Add job status tracking
5. Configure load balancer

## Performance

- **Single resume**: ~200-500ms
- **Batch (10 resumes)**: ~3-5s (sequential)
- **Memory**: ~300MB base + ~50MB per concurrent request
- **CPU**: 1 core sufficient for <10 req/sec

## Limitations

- spaCy `en_core_web_sm` model (lightweight but less accurate than `trf`)
- Synchronous processing (not optimized for bulk)
- Simple token auth (upgrade to JWT for production)
- English language only

## Future Enhancements

- [ ] Support for `en_core_web_trf` (transformer model)
- [ ] Multi-language support
- [ ] Async batch processing with Celery
- [ ] Resume ranking/comparison
- [ ] Custom skill taxonomy upload
- [ ] ATS integration (Greenhouse, Lever)
- [ ] GraphQL API
- [ ] Real-time streaming parsing

## Contributing

1. Fork repository
2. Create feature branch
3. Add tests for new features
4. Ensure `pytest` passes
5. Submit pull request

## License

MIT License - see LICENSE file

## Support

- Documentation: http://localhost:8000/docs
- Issues: GitHub Issues
- Email: support@example.com
