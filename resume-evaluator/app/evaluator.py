"""
Resume Evaluator - Score resumes against job descriptions
"""
from typing import Dict, List, Any, Optional
import logging
from rapidfuzz import fuzz
import nltk
from nltk.tokenize import sent_tokenize

from .schemas import JobDescription, Scores, SkillMatch

logger = logging.getLogger(__name__)


class ResumeEvaluator:
    """Evaluate parsed resume data against job requirements"""
    
    def __init__(self, config: Optional[Dict] = None):
        """Initialize evaluator with scoring weights"""
        self.config = config or {
            "skill_weight": 0.50,
            "experience_weight": 0.30,
            "education_weight": 0.20,
            "fuzzy_threshold": 80,
            "required_skill_weight": 0.70,
            "preferred_skill_weight": 0.30
        }
    
    def evaluate(self, parsed_data: Dict[str, Any], job_desc: Optional[JobDescription] = None) -> Dict[str, Any]:
        """
        Main evaluation function
        
        Args:
            parsed_data: Parsed resume data from ResumeParser
            job_desc: Optional job description to evaluate against
        
        Returns:
            Complete evaluation result with scores
        """
        # Initialize result
        result = {
            "candidate": parsed_data["candidate"],
            "education": parsed_data["education"],
            "experience": parsed_data["experience"],
            "skills": parsed_data["skills"],
            "skill_match": None,
            "summary": "",
            "scores": None,
            "warnings": []
        }
        
        # Calculate scores
        if job_desc:
            # Evaluate against job description
            skill_match, skill_score = self._evaluate_skills(parsed_data["skills"], job_desc)
            experience_score = self._evaluate_experience(parsed_data["experience"], job_desc)
            education_score = self._evaluate_education(parsed_data["education"], job_desc)
            
            result["skill_match"] = skill_match
        else:
            # No job description - provide baseline scores
            skill_score = self._baseline_skill_score(parsed_data["skills"])
            experience_score = self._baseline_experience_score(parsed_data["experience"])
            education_score = self._baseline_education_score(parsed_data["education"])
        
        # Calculate overall score
        overall_score = (
            skill_score * self.config["skill_weight"] +
            experience_score * self.config["experience_weight"] +
            education_score * self.config["education_weight"]
        )
        
        result["scores"] = Scores(
            skill_score=round(skill_score, 2),
            experience_score=round(experience_score, 2),
            education_score=round(education_score, 2),
            overall_score=round(overall_score, 2)
        )
        
        # Generate summary
        result["summary"] = self._generate_summary(result)
        
        # Add warnings
        result["warnings"] = self._generate_warnings(result)
        
        return result
    
    def _evaluate_skills(self, candidate_skills: List[Dict], job_desc: JobDescription) -> tuple:
        """Evaluate candidate skills against job requirements"""
        required_matched = []
        required_missing = []
        preferred_matched = []
        preferred_missing = []
        
        candidate_skill_names = [s["skill_name"].lower() for s in candidate_skills]
        
        # Match required skills
        for req_skill in job_desc.required_skills:
            matched = False
            for cand_skill in candidate_skill_names:
                if fuzz.ratio(req_skill.lower(), cand_skill) >= self.config["fuzzy_threshold"]:
                    required_matched.append(req_skill)
                    matched = True
                    break
            if not matched:
                required_missing.append(req_skill)
        
        # Match preferred skills
        for pref_skill in job_desc.preferred_skills:
            matched = False
            for cand_skill in candidate_skill_names:
                if fuzz.ratio(pref_skill.lower(), cand_skill) >= self.config["fuzzy_threshold"]:
                    preferred_matched.append(pref_skill)
                    matched = True
                    break
            if not matched:
                preferred_missing.append(pref_skill)
        
        # Calculate skill match score
        required_ratio = len(required_matched) / len(job_desc.required_skills) if job_desc.required_skills else 1.0
        preferred_ratio = len(preferred_matched) / len(job_desc.preferred_skills) if job_desc.preferred_skills else 1.0
        
        skill_score = (
            required_ratio * self.config["required_skill_weight"] * 100 +
            preferred_ratio * self.config["preferred_skill_weight"] * 100
        )
        
        skill_match = SkillMatch(
            required_matched=required_matched,
            required_missing=required_missing,
            preferred_matched=preferred_matched,
            preferred_missing=preferred_missing,
            score=round(skill_score, 2)
        )
        
        return skill_match, skill_score
    
    def _evaluate_experience(self, experiences: List[Dict], job_desc: JobDescription) -> float:
        """Evaluate work experience"""
        if not job_desc.experience_years:
            return self._baseline_experience_score(experiences)
        
        # Calculate total years of experience
        total_months = sum(exp.get("duration_months", 0) for exp in experiences)
        candidate_years = total_months / 12.0
        
        # Score based on required years
        if candidate_years >= job_desc.experience_years:
            return 100.0
        else:
            # Partial credit
            ratio = candidate_years / job_desc.experience_years
            return min(100.0, ratio * 100.0)
    
    def _evaluate_education(self, education: List[Dict], job_desc: JobDescription) -> float:
        """Evaluate education level"""
        if not job_desc.education_level:
            return self._baseline_education_score(education)
        
        # Education hierarchy
        edu_levels = {
            "high school": 1,
            "associate": 2,
            "bachelor": 3,
            "master": 4,
            "mba": 4,
            "phd": 5,
            "doctorate": 5
        }
        
        required_level = 0
        for key, level in edu_levels.items():
            if key in job_desc.education_level.lower():
                required_level = level
                break
        
        # Find highest candidate education
        candidate_level = 0
        for edu in education:
            degree = edu.get("degree", "").lower()
            for key, level in edu_levels.items():
                if key in degree:
                    candidate_level = max(candidate_level, level)
        
        # Score
        if candidate_level >= required_level:
            return 100.0
        elif candidate_level == required_level - 1:
            return 70.0  # One level below
        else:
            return 40.0  # Significantly below
    
    def _baseline_skill_score(self, skills: List[Dict]) -> float:
        """Baseline skill score when no job description provided"""
        # Score based on number and confidence of skills
        if not skills:
            return 0.0
        
        avg_confidence = sum(s.get("confidence", 0.5) for s in skills) / len(skills)
        skill_count_score = min(100.0, len(skills) * 5)  # Max at 20 skills
        
        return (avg_confidence * 50) + (skill_count_score * 0.5)
    
    def _baseline_experience_score(self, experiences: List[Dict]) -> float:
        """Baseline experience score when no job description provided"""
        if not experiences:
            return 0.0
        
        total_months = sum(exp.get("duration_months", 0) for exp in experiences)
        years = total_months / 12.0
        
        # Score based on years (max 100 at 10+ years)
        return min(100.0, years * 10)
    
    def _baseline_education_score(self, education: List[Dict]) -> float:
        """Baseline education score when no job description provided"""
        if not education:
            return 50.0  # Neutral score
        
        # Simple score based on highest degree
        degrees_value = {
            "phd": 100,
            "doctorate": 100,
            "master": 90,
            "mba": 90,
            "bachelor": 80,
            "associate": 60,
            "diploma": 50
        }
        
        max_score = 50.0
        for edu in education:
            degree = edu.get("degree", "").lower()
            for key, value in degrees_value.items():
                if key in degree:
                    max_score = max(max_score, value)
        
        return max_score
    
    def _generate_summary(self, result: Dict) -> str:
        """Generate auto-summary of candidate"""
        try:
            candidate = result["candidate"]
            experience = result["experience"]
            education = result["education"]
            skills = result["skills"]
            
            # Build summary sentences
            sentences = []
            
            # Sentence 1: Name and years of experience
            name = candidate.get("name", "Candidate")
            total_months = sum(exp.get("duration_months", 0) for exp in experience)
            years = round(total_months / 12.0, 1)
            sentences.append(f"{name} has {years} years of professional experience.")
            
            # Sentence 2: Education
            if education:
                highest_degree = education[0].get("degree", "degree")
                institution = education[0].get("institution", "")
                edu_str = f"{highest_degree}"
                if institution:
                    edu_str += f" from {institution}"
                sentences.append(f"They hold a {edu_str}.")
            
            # Sentence 3: Skills
            if skills:
                top_skills = [s["skill_name"] for s in skills[:5]]
                skills_str = ", ".join(top_skills)
                sentences.append(f"Key skills include {skills_str}.")
            
            return " ".join(sentences)
        except Exception as e:
            logger.error(f"Error generating summary: {str(e)}")
            return "Professional candidate with relevant experience and skills."
    
    def _generate_warnings(self, result: Dict) -> List[str]:
        """Generate warnings based on evaluation"""
        warnings = []
        
        # Check for missing contact info
        candidate = result["candidate"]
        if not candidate.get("email"):
            warnings.append("No email address found")
        if not candidate.get("phone"):
            warnings.append("No phone number found")
        
        # Check for incomplete experience data
        for exp in result["experience"]:
            if not exp.get("duration_months"):
                warnings.append("Low confidence in experience date parsing")
                break
        
        # Check for education data
        if not result["education"]:
            warnings.append("No education information found")
        
        # Check skill match if available
        if result["skill_match"]:
            missing_count = len(result["skill_match"].required_missing)
            if missing_count > 0:
                warnings.append(f"Missing {missing_count} required skills")
        
        return warnings
