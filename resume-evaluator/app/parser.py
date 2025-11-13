"""
Resume Parser - Extract structured data from resume text using spaCy and NLTK
"""
import re
import spacy
import nltk
from typing import Dict, List, Any, Optional
import logging
from datetime import datetime
import dateparser
from rapidfuzz import fuzz
import pdfplumber
import io
from docx import Document

from .skills_database import SKILL_PATTERNS, DEGREE_PATTERNS, SKILL_CATEGORIES
from .utils import clean_text, extract_email, extract_phone, extract_urls

logger = logging.getLogger(__name__)


class ResumeParser:
    """Parse resumes and extract structured information"""
    
    def __init__(self):
        """Initialize parser with spaCy model and custom matchers"""
        # Load spaCy model
        try:
            self.nlp = spacy.load("en_core_web_sm")
            logger.info("Loaded spaCy model: en_core_web_sm")
        except OSError:
            logger.error("spaCy model not found. Run: python -m spacy download en_core_web_sm")
            raise
        
        # Download NLTK data if needed
        try:
            nltk.data.find('tokenizers/punkt')
        except LookupError:
            nltk.download('punkt', quiet=True)
        
        try:
            nltk.data.find('corpora/stopwords')
        except LookupError:
            nltk.download('stopwords', quiet=True)
        
        from nltk.corpus import stopwords
        self.stopwords = set(stopwords.words('english'))
        
        # Add custom entity ruler for skills, degrees, etc.
        if "entity_ruler" not in self.nlp.pipe_names:
            ruler = self.nlp.add_pipe("entity_ruler", before="ner")
            patterns = self._create_entity_patterns()
            ruler.add_patterns(patterns)
    
    def _create_entity_patterns(self) -> List[Dict]:
        """Create custom entity patterns for skills and degrees"""
        patterns = []
        
        # Add skill patterns
        for skill in SKILL_PATTERNS:
            patterns.append({"label": "SKILL", "pattern": skill})
        
        # Add degree patterns
        for degree in DEGREE_PATTERNS:
            patterns.append({"label": "DEGREE", "pattern": degree})
        
        return patterns
    
    def extract_text_from_file(self, file_content: bytes, file_extension: str) -> str:
        """Extract text from PDF, DOCX, or TXT file"""
        try:
            if file_extension == '.pdf':
                return self._extract_from_pdf(file_content)
            elif file_extension in ['.docx', '.doc']:
                return self._extract_from_docx(file_content)
            elif file_extension == '.txt':
                return file_content.decode('utf-8', errors='ignore')
            else:
                raise ValueError(f"Unsupported file extension: {file_extension}")
        except Exception as e:
            logger.error(f"Error extracting text from file: {str(e)}")
            raise
    
    def _extract_from_pdf(self, pdf_content: bytes) -> str:
        """Extract text from PDF using pdfplumber"""
        text_parts = []
        with pdfplumber.open(io.BytesIO(pdf_content)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n\n".join(text_parts)
    
    def _extract_from_docx(self, docx_content: bytes) -> str:
        """Extract text from DOCX"""
        doc = Document(io.BytesIO(docx_content))
        return "\n\n".join([para.text for para in doc.paragraphs if para.text.strip()])
    
    def parse(self, text: str) -> Dict[str, Any]:
        """Main parsing function - extract all structured data from resume"""
        # Clean and normalize text
        cleaned_text = clean_text(text)
        
        # Process with spaCy
        doc = self.nlp(cleaned_text)
        
        # Extract different sections
        candidate_info = self._extract_candidate_info(cleaned_text, doc)
        education = self._extract_education(cleaned_text, doc)
        experience = self._extract_experience(cleaned_text, doc)
        skills = self._extract_skills(cleaned_text, doc)
        
        return {
            "candidate": candidate_info,
            "education": education,
            "experience": experience,
            "skills": skills,
            "raw_text": text
        }
    
    def _extract_candidate_info(self, text: str, doc) -> Dict[str, Optional[str]]:
        """Extract candidate contact information"""
        info = {
            "name": None,
            "email": None,
            "phone": None,
            "location": None,
            "linkedin": None,
            "github": None
        }
        
        # Extract name (usually first PERSON entity in first 500 chars)
        first_part = text[:500]
        first_doc = self.nlp(first_part)
        for ent in first_doc.ents:
            if ent.label_ == "PERSON" and len(ent.text.split()) >= 2:
                info["name"] = ent.text
                break
        
        # Extract email
        info["email"] = extract_email(text)
        
        # Extract phone
        info["phone"] = extract_phone(text)
        
        # Extract URLs (LinkedIn, GitHub)
        urls = extract_urls(text)
        for url in urls:
            if 'linkedin.com' in url.lower():
                info["linkedin"] = url
            elif 'github.com' in url.lower():
                info["github"] = url
        
        # Extract location (look for GPE entities near common keywords)
        location_keywords = ['location', 'address', 'city', 'based in', 'residing in']
        for sent in doc.sents:
            if any(kw in sent.text.lower() for kw in location_keywords):
                for ent in sent.ents:
                    if ent.label_ in ["GPE", "LOC"]:
                        info["location"] = ent.text
                        break
        
        return info
    
    def _extract_education(self, text: str, doc) -> List[Dict]:
        """Extract education information"""
        education_list = []
        
        # Find education section
        education_pattern = r'(?i)(education|academic|qualification|degree).*?(?=(experience|work|employment|skills|projects|$))'
        education_match = re.search(education_pattern, text, re.DOTALL)
        
        if education_match:
            edu_text = education_match.group(0)
            edu_doc = self.nlp(edu_text)
            
            # Extract degrees and institutions
            for sent in edu_doc.sents:
                degree_info = {}
                
                # Look for degree mentions
                for ent in sent.ents:
                    if ent.label_ == "DEGREE":
                        degree_info["degree"] = ent.text
                    elif ent.label_ == "ORG" and not degree_info.get("institution"):
                        degree_info["institution"] = ent.text
                
                # Extract years
                years = re.findall(r'\b(19|20)\d{2}\b', sent.text)
                if years and len(years) >= 1:
                    degree_info["start_year"] = int(years[0]) if len(years) > 1 else None
                    degree_info["end_year"] = int(years[-1])
                
                if degree_info.get("degree") or degree_info.get("institution"):
                    if not degree_info.get("degree"):
                        degree_info["degree"] = "Degree"
                    if not degree_info.get("institution"):
                        degree_info["institution"] = "University"
                    education_list.append(degree_info)
        
        return education_list
    
    def _extract_experience(self, text: str, doc) -> List[Dict]:
        """Extract work experience"""
        experience_list = []
        
        # Find experience section
        exp_pattern = r'(?i)(experience|employment|work history).*?(?=(education|skills|projects|certifications|$))'
        exp_match = re.search(exp_pattern, text, re.DOTALL)
        
        if exp_match:
            exp_text = exp_match.group(0)
            
            # Split by common job entry delimiters
            job_entries = re.split(r'\n(?=[A-Z][a-z]+ [A-Z]|[A-Z]{2,})', exp_text)
            
            for entry in job_entries:
                if len(entry.strip()) < 20:  # Skip very short entries
                    continue
                
                job_info = {}
                entry_doc = self.nlp(entry)
                
                # Extract title and company
                orgs = [ent.text for ent in entry_doc.ents if ent.label_ == "ORG"]
                if orgs:
                    job_info["company"] = orgs[0]
                
                # Extract title from first line or before company
                lines = entry.strip().split('\n')
                if lines:
                    job_info["title"] = lines[0].strip()
                
                # Extract dates
                dates = re.findall(r'(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}', entry)
                if dates:
                    job_info["start_date"] = dates[0] if len(dates) > 0 else None
                    job_info["end_date"] = dates[1] if len(dates) > 1 else "Present"
                    
                    # Calculate duration
                    if job_info.get("start_date") and job_info.get("end_date"):
                        duration = self._calculate_duration(job_info["start_date"], job_info["end_date"])
                        job_info["duration_months"] = duration
                
                # Extract bullet points
                bullets = re.findall(r'[•●○-]\s*(.+)', entry)
                job_info["bullets"] = bullets if bullets else []
                
                if job_info.get("title") or job_info.get("company"):
                    if not job_info.get("title"):
                        job_info["title"] = "Position"
                    if not job_info.get("company"):
                        job_info["company"] = "Company"
                    experience_list.append(job_info)
        
        return experience_list
    
    def _calculate_duration(self, start_date: str, end_date: str) -> int:
        """Calculate duration in months between two dates"""
        try:
            start = dateparser.parse(start_date)
            end = dateparser.parse(end_date) if end_date.lower() != "present" else datetime.now()
            
            if start and end:
                months = (end.year - start.year) * 12 + (end.month - start.month)
                return max(0, months)
        except:
            pass
        return 0
    
    def _extract_skills(self, text: str, doc) -> List[Dict]:
        """Extract skills with confidence scores"""
        skills_found = {}
        
        # Extract from spaCy entities
        for ent in doc.ents:
            if ent.label_ == "SKILL":
                skill_name = ent.text
                if skill_name not in skills_found:
                    skills_found[skill_name] = {
                        "skill_name": skill_name,
                        "extracted_variants": [skill_name],
                        "confidence": 0.9,
                        "category": self._categorize_skill(skill_name)
                    }
        
        # Fuzzy match against known skills database
        for known_skill in SKILL_PATTERNS:
            for word in text.split():
                ratio = fuzz.ratio(word.lower(), known_skill.lower())
                if ratio >= 80:  # High confidence threshold
                    if known_skill not in skills_found:
                        skills_found[known_skill] = {
                            "skill_name": known_skill,
                            "extracted_variants": [word],
                            "confidence": ratio / 100.0,
                            "category": self._categorize_skill(known_skill)
                        }
                    else:
                        skills_found[known_skill]["extracted_variants"].append(word)
        
        return list(skills_found.values())
    
    def _categorize_skill(self, skill: str) -> str:
        """Categorize skill based on predefined categories"""
        skill_lower = skill.lower()
        for category, skills_list in SKILL_CATEGORIES.items():
            if skill_lower in [s.lower() for s in skills_list]:
                return category
        return "other"