"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { 
  Brain, 
  Clock, 
  Code,
  Database,
  Cloud,
  Shield,
  GitBranch,
  TrendingUp,
  Globe,
  Laptop
} from "lucide-react"

interface AvailableAssessmentsProps {
  onStartAssessment: (assessmentId: string) => void
}

interface Assessment {
  id: string
  title: string
  category: string
  difficulty: string
  duration: string
  skills: string[]
  questionCount: number
}

const categoryIcons: Record<string, any> = {
  'Programming': Code,
  'Frontend': Laptop,
  'Backend': Database,
  'Database': Database,
  'AI/ML': Brain,
  'Infrastructure': Cloud,
  'Security': Shield,
  'Development Tools': GitBranch,
  'Computer Science': TrendingUp,
  'default': Globe
}

const categoryColors: Record<string, string> = {
  'Programming': 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
  'Frontend': 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
  'Backend': 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
  'Database': 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
  'AI/ML': 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
  'Infrastructure': 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
  'Security': 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
  'Development Tools': 'bg-teal-100 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400',
  'Computer Science': 'bg-pink-100 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400',
  'default': 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400'
}

export function AvailableAssessments({ onStartAssessment }: AvailableAssessmentsProps) {
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [groupedAssessments, setGroupedAssessments] = useState<Record<string, Assessment[]>>({})

  useEffect(() => {
    fetchAssessments()
  }, [])

  const fetchAssessments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/assessments')
      const data = await response.json()
      
      if (data.success) {
        setAssessments(data.data)
        
        // Group assessments by category
        const grouped = data.data.reduce((acc: Record<string, Assessment[]>, assessment: Assessment) => {
          if (!acc[assessment.category]) {
            acc[assessment.category] = []
          }
          acc[assessment.category].push(assessment)
          return acc
        }, {})
        
        setGroupedAssessments(grouped)
        toast.success(`Loaded ${data.data.length} assessments`)
      } else {
        toast.error('Failed to load assessments')
      }
    } catch (error) {
      console.error('Error fetching assessments:', error)
      toast.error('Failed to load assessments')
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'Advanced': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {Object.entries(groupedAssessments).map(([category, categoryAssessments]) => {
        const Icon = categoryIcons[category] || categoryIcons['default']
        const color = categoryColors[category] || categoryColors['default']
        
        return (
          <div key={category} className="fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">{category}</h3>
                <p className="text-sm text-muted-foreground">
                  {categoryAssessments.length} assessment{categoryAssessments.length !== 1 ? 's' : ''} available
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryAssessments.map((assessment) => (
                <Card 
                  key={assessment.id} 
                  className="hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-primary"
                  onClick={() => onStartAssessment(assessment.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{assessment.title}</CardTitle>
                      <Badge className={getDifficultyColor(assessment.difficulty)}>
                        {assessment.difficulty}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {assessment.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Brain className="h-3 w-3" />
                        {assessment.questionCount} questions
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1">
                        {assessment.skills.slice(0, 3).map((skill, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {assessment.skills.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{assessment.skills.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      <Button size="sm" className="w-full" variant="default">
                        Start Assessment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      })}
    </div> 
  )
}



