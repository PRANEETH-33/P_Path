// Mock BERT NLP service for resume analysis
// This is a placeholder implementation that returns mock data
// In a production environment, this would connect to a real BERT/NLP service

interface SkillEntity {
  skill: string
  confidence: number
  category: string
  context: string
}

interface ExperienceEntity {
  title: string
  company: string
  duration: string
  startDate?: string
  endDate?: string
  achievements: string[]
}

interface SentimentResult {
  tone: 'professional' | 'casual' | 'confident' | 'modest'
  confidence: number
  positivity: number
  emotions?: { [key: string]: number }
}

interface ResumeAnalysis {
  skills: SkillEntity[]
  experience: ExperienceEntity[]
  sentiment: SentimentResult
  entities: { [key: string]: string[] }
  keywords: string[]
  readability: {
    score: number
    metrics: {
      wordCount: number
      sentenceCount: number
      avgSentenceLength: number
      fleschReadingEase: number
      gunningFogIndex: number
    }
  }
}

class BertNLPService {
  async analyzeResume(resumeContent: string, jobTitle?: string): Promise<ResumeAnalysis> {
    // In a real implementation, this would send the resume to a BERT/NLP service
    // For now, we'll return mock data
    
    const mockSkills: SkillEntity[] = [
      { skill: "JavaScript", confidence: 0.95, category: "Technical", context: "Frontend Development" },
      { skill: "React", confidence: 0.9, category: "Technical", context: "Frontend Development" },
      { skill: "TypeScript", confidence: 0.85, category: "Technical", context: "Frontend Development" },
      { skill: "Communication", confidence: 0.8, category: "Soft", context: "Team Collaboration" },
      { skill: "Problem Solving", confidence: 0.85, category: "Soft", context: "Project Management" }
    ]

    const mockExperience: ExperienceEntity[] = [
      {
        title: "Frontend Developer",
        company: "Tech Corp",
        duration: "2 years",
        startDate: "2021-01",
        endDate: "2023-01",
        achievements: [
          "Led development of responsive web applications using React and TypeScript",
          "Improved application performance by 40% through code optimization",
          "Mentored 3 junior developers"
        ]
      }
    ]

    // Calculate basic metrics from the resume content
    const words = resumeContent.trim().split(/\s+/)
    const sentences = resumeContent.split(/[.!?]+\s/).filter(Boolean)
    const avgSentenceLength = words.length / sentences.length

    return {
      skills: mockSkills,
      experience: mockExperience,
      sentiment: {
        tone: "professional",
        confidence: 0.85,
        positivity: 0.75
      },
      entities: {
        organizations: ["Tech Corp"],
        technologies: ["JavaScript", "React", "TypeScript"],
        roles: ["Frontend Developer"]
      },
      keywords: ["frontend", "development", "react", "typescript", "javascript", "responsive", "web", "applications"],
      readability: {
        score: 75,
        metrics: {
          wordCount: words.length,
          sentenceCount: sentences.length,
          avgSentenceLength: avgSentenceLength,
          fleschReadingEase: 65,
          gunningFogIndex: 12
        }
      }
    }
  }
}

export const bertNLPService = new BertNLPService()