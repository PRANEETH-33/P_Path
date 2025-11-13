"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { 
  ArrowLeft, 
  ArrowRight, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Timer,
  Brain,
  Target,
  Trophy
} from "lucide-react"

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface Assessment {
  id: string
  title: string
  category: string
  difficulty: string
  duration: string
  skills: string[]
  questions: Question[]
}



interface AssessmentInterfaceProps {
  assessmentId: string
}

export function AssessmentInterface({ assessmentId }: AssessmentInterfaceProps) {
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [answers, setAnswers] = useState<{ [key: number]: number }>({})
  const [isStarted, setIsStarted] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [score, setScore] = useState(0)
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssessment()
  }, [assessmentId])

  // Reset selected answer when question changes
  useEffect(() => {
    if (selectedAssessment) {
      const currentQuestion = selectedAssessment.questions[currentQuestionIndex]
      // Check if we already answered this question
      const previousAnswer = answers[currentQuestion.id]
      setSelectedAnswer(previousAnswer !== undefined ? previousAnswer : null)
    }
  }, [currentQuestionIndex, selectedAssessment])

  const fetchAssessment = async () => {
    try {
      setLoading(true)
      // Always shuffle questions for random experience
      const response = await fetch(`/api/assessments?domain=${assessmentId}&shuffle=true`)
      const data = await response.json()
      
      if (data.success) {
        setSelectedAssessment(data.data)
        toast.success(`Loaded ${data.data.title} assessment with randomized questions`)
      } else {
        toast.error('Failed to load assessment')
      }
    } catch (error) {
      console.error('Error fetching assessment:', error)
      toast.error('Failed to load assessment')
    } finally {
      setLoading(false)
    }
  }



  const startAssessment = () => {
    setIsStarted(true)
    setCurrentQuestionIndex(0)
    setAnswers({})
    setSelectedAnswer(null)
    setScore(0)
    setShowResults(false)
    setIsCompleted(false)
  }

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNextQuestion = () => {
    if (selectedAnswer !== null && selectedAssessment) {
      const currentQuestion = selectedAssessment.questions[currentQuestionIndex]
      setAnswers(prev => ({
        ...prev,
        [currentQuestion.id]: selectedAnswer
      }))

      if (currentQuestionIndex < selectedAssessment.questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1)
        // Don't set selectedAnswer here - let useEffect handle it
      } else {
        handleCompleteAssessment()
      }
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
      // Don't set selectedAnswer here - let useEffect handle it
    }
  }

  const handleCompleteAssessment = () => {
    if (!selectedAssessment) return

    let correctAnswers = 0
    selectedAssessment.questions.forEach(question => {
      const userAnswer = answers[question.id]
      if (userAnswer === question.correctAnswer) {
        correctAnswers++
      }
    })

    const finalScore = Math.round((correctAnswers / selectedAssessment.questions.length) * 100)
    setScore(finalScore)
    setIsCompleted(true)
    setShowResults(true)
  }

  const resetAssessment = () => {
    setIsStarted(false)
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setAnswers({})
    setScore(0)
    setShowResults(false)
    setIsCompleted(false)
    // Re-fetch to get new shuffled questions
    fetchAssessment()
  }



  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (!selectedAssessment) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No assessment found</p>
      </div>
    )
  }

  if (!isStarted) {
    return (
      <div className="space-y-6 fade-in">
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Brain className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">{selectedAssessment.title}</CardTitle>
            <CardDescription className="text-base mt-2">
              {selectedAssessment.category} Assessment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary">{selectedAssessment.questions.length}</div>
                <div className="text-sm text-muted-foreground">Questions</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary">{selectedAssessment.duration}</div>
                <div className="text-sm text-muted-foreground">Duration</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Skills Covered:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedAssessment.skills.map((skill, idx) => (
                  <Badge key={idx} variant="secondary">{skill}</Badge>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Instructions:
              </h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Answer all {selectedAssessment.questions.length} multiple-choice questions</li>
                <li>• You can navigate between questions using Previous/Next buttons</li>
                <li>• Your answers will be saved as you progress</li>
                <li>• Review your results at the end</li>
              </ul>
            </div>

            <Button onClick={startAssessment} className="w-full" size="lg">
              <Brain className="h-4 w-4 mr-2" />
              Start Assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showResults) {
    const isPassed = score >= 70 // Default passing score
    const correctAnswers = Object.keys(answers).filter(
      questionId => {
        const question = selectedAssessment.questions.find(q => q.id === Number(questionId))
        return question && answers[Number(questionId)] === question.correctAnswer
      }
    ).length

    return (
      <div className="space-y-6 fade-in">
        <Card className="professional-card">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {isPassed ? (
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <Trophy className="h-10 w-10 text-green-600" />
                </div>
              ) : (
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="h-10 w-10 text-red-600" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">
              {isPassed ? "Congratulations!" : "Assessment Complete"}
            </CardTitle>
            <CardDescription>
              {isPassed 
                ? "You've successfully passed the assessment!" 
                : "Keep practicing to improve your score."
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{score}%</div>
                <div className="text-sm text-blue-700">Final Score</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">{correctAnswers}</div>
                <div className="text-sm text-green-700">Correct Answers</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">{selectedAssessment.questions.length}</div>
                <div className="text-sm text-purple-700">Total Questions</div>
              </div>
          </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Question Review</h3>
              {selectedAssessment.questions.map((question, index) => {
                const userAnswer = answers[question.id]
                const isCorrect = userAnswer === question.correctAnswer

            return (
                  <div key={question.id} className="border rounded-lg p-4 slide-in-left">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium">Question {index + 1}</h4>
                      <div className="flex items-center gap-2">
                    {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                          <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                    </div>
                    <p className="mb-3">{question.question}</p>
                  <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                      <div
                        key={optionIndex}
                          className={`p-2 rounded ${
                            optionIndex === question.correctAnswer
                              ? 'bg-green-100 border-green-300'
                            : optionIndex === userAnswer && !isCorrect
                              ? 'bg-red-100 border-red-300'
                              : 'bg-gray-50'
                          }`}
                        >
                          {option}
                          {optionIndex === question.correctAnswer && (
                            <CheckCircle className="h-4 w-4 text-green-600 inline ml-2" />
                          )}
                          {optionIndex === userAnswer && !isCorrect && (
                            <XCircle className="h-4 w-4 text-red-600 inline ml-2" />
                          )}
                      </div>
                    ))}
                  </div>
                    <p className="mt-3 text-sm text-gray-600">
                      <strong>Explanation:</strong> {question.explanation}
                    </p>
                  </div>
            )
          })}
        </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={resetAssessment} variant="outline">
                Take Another Assessment
              </Button>
              <Button onClick={() => setShowResults(false)}>
                Review Answers
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = selectedAssessment.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / selectedAssessment.questions.length) * 100

  return (
    <div className="space-y-6 fade-in">
        {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{selectedAssessment.title}</h2>
          <p className="text-muted-foreground">Question {currentQuestionIndex + 1} of {selectedAssessment.questions.length}</p>
        </div>
      </div>

      {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card className="professional-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className={getDifficultyColor(selectedAssessment.difficulty.toLowerCase())}>
                {selectedAssessment.difficulty}
              </Badge>
              <Badge variant="outline">{selectedAssessment.category}</Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {selectedAssessment.questions.length}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">{currentQuestion.question}</h3>
            
            <RadioGroup 
              value={selectedAnswer !== null ? selectedAnswer.toString() : undefined} 
              onValueChange={(value) => setSelectedAnswer(parseInt(value))}
              key={currentQuestion.id}
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
            ))}
            </RadioGroup>
          </div>

        {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null}
              className="premium-button"
            >
              {currentQuestionIndex === selectedAssessment.questions.length - 1 ? (
                <>
                  Complete Assessment
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              ) : (
                <>
                  Next Question
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
              </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
