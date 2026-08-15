"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useAppSelector } from "@/store/hooks"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { apiClient } from "@/lib/api-client"
import { 
  isAssessmentPassed, 
  getResultBadgeVariant, 
  getResultStatusText, 
} from "@/lib/assessment-helpers"
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Award, 
  TrendingUp, 
  ArrowLeft,
  Download,
  RotateCcw,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Eye,
  Target,
  BookOpen,
  Users,
  Timer,
  Star,
  BarChart3,
  FileText,
  PlayCircle
} from "lucide-react"

interface Assessment {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  passingScore: number
  maxAttempts: number
  timeLimit?: number
  type: 'simulation' | 'mixed'
  status: 'draft' | 'published' | 'archived'
  scenarios: Array<{
    id: string
    title: string
    description: string
    category: string
    difficulty: 'easy' | 'medium' | 'hard'
    type: '360-image' | '360-video' | 'regular-image' | 'regular-video'
    estimatedDuration: number
    totalPoints: number
    mediaUrl: string
    order: number
    hotspots: Array<{
      id: string
      title: string
      content: string
      type: 'info' | 'interaction' | 'choice'
      points: number
      position: {
        yaw: number
        pitch: number
      }
      choices?: Array<{
        id: string
        text: string
        correct: boolean
        explanation?: string
      }>
    }>
  }>
}

interface AssessmentResult {
  id: string
  assessmentId: string
  studentId: string
  score: number
  status: 'completed' | 'in_progress' | 'failed'
  completedAt?: string
  completedDuration?: number
  questionsCorrect: number
  questionsIncorrect: number
  itemsFound: number
  totalItems: number
  attempts: number
  feedback?: string
  review?: string
  responses?: StudentResponse[]
  assessment?: Assessment
}

interface StudentResponse {
  id: string
  hotspotId: string
  choiceId?: string
  isCorrect: boolean
  responseTime: number
  pointsEarned: number
  createdAt: string
}

export default function AssessmentResultsPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAppSelector((state) => state.auth)
  
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [responses, setResponses] = useState<StudentResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const assessmentId = params.id as string

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch student's result for this assessment
        if (user?.id) {
          const studentResults = await apiClient.assessmentResults.getStudentResults(user.id)
          const assessmentResult = (studentResults as AssessmentResult[]).find((r: AssessmentResult) => r.assessmentId === assessmentId)
          
          if (assessmentResult) {
            // Fetch detailed result with assessment and responses
            try {
              const detailedResult = await apiClient.assessmentResults.getDetailedResult(assessmentResult.id) as AssessmentResult
              setResult(detailedResult)
              setAssessment(detailedResult.assessment || null)
              setResponses(detailedResult.responses || [])
            } catch (detailedError) {
              console.error('Error fetching detailed results:', detailedError)
              // Fallback to basic result
            setResult(assessmentResult)
            
              // Fetch assessment details separately
              try {
                const assessmentData = await apiClient.assessments.getAssessmentById(assessmentId, { includeScenarios: true, includeHotspots: true })
                setAssessment(assessmentData as Assessment)
              } catch (assessmentError) {
                console.error('Error fetching assessment details:', assessmentError)
              }
              
              // Fetch responses separately
            try {
              const responsesData = await apiClient.assessmentResults.getStudentResponses(assessmentResult.id)
              setResponses(responsesData as StudentResponse[])
            } catch (responseError) {
              console.error('Error fetching responses:', responseError)
              }
            }
          } else {
            setError('No results found for this assessment')
          }
        }
      } catch (err) {
        console.error('Error fetching results:', err)
        setError('Failed to load assessment results. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    if (assessmentId && user?.id) {
      fetchResults()
    }
  }, [assessmentId, user?.id])

  const handleRetakeAssessment = () => {
    router.push(`/student/assessments/${assessmentId}/take`)
  }

  const handleBackToAssessments = () => {
    router.push('/student/assessments')
  }

  const handleDownloadResults = () => {
    if (!assessment || !result) return

    const scenarioPerformance = getScenarioPerformance()
    const hotspotAnalysis = getHotspotAnalysis()
    const performanceStats = getPerformanceStats()

    // Create comprehensive CSV data
    const csvData = [
      // Header section
      ['ASSESSMENT RESULTS REPORT'],
      ['Generated on', new Date().toLocaleString()],
      [''],
      
      // Assessment overview
      ['ASSESSMENT OVERVIEW'],
      ['Assessment Title', assessment.title],
      ['Description', assessment.description],
      ['Category', assessment.category],
      ['Difficulty', assessment.difficulty],
      ['Type', assessment.type],
      ['Time Limit', assessment.timeLimit ? `${assessment.timeLimit} minutes` : 'No limit'],
      ['Max Attempts', assessment.maxAttempts],
      ['Passing Score', `${assessment.passingScore}%`],
      [''],
      
      // Results overview
      ['RESULTS OVERVIEW'],
      ['Final Score', `${result.score}%`],
      ['Status', result.status],
      ['Attempt Number', result.attempts],
      ['Time Taken', result.completedDuration ? `${Math.floor(result.completedDuration / 60)}:${(result.completedDuration % 60).toString().padStart(2, '0')}` : 'N/A'],
      ['Completed At', result.completedAt ? new Date(result.completedAt).toLocaleString() : 'N/A'],
      ['Questions Correct', result.questionsCorrect],
      ['Questions Incorrect', result.questionsIncorrect],
      ['Items Found', `${result.itemsFound}/${result.totalItems}`],
      [''],
      
      // Performance statistics
      ['PERFORMANCE STATISTICS'],
      ['Total Hotspots', performanceStats?.totalHotspots || 0],
      ['Answered Hotspots', performanceStats?.answeredHotspots || 0],
      ['Correct Answers', performanceStats?.correctAnswers || 0],
      ['Accuracy', `${Math.round(performanceStats?.accuracy || 0)}%`],
      ['Total Possible Points', performanceStats?.totalPossiblePoints || 0],
      ['Points Earned', performanceStats?.earnedPoints || 0],
      ['Points Percentage', `${Math.round(performanceStats?.pointsPercentage || 0)}%`],
      [''],
      
      // Scenario performance
      ['SCENARIO PERFORMANCE'],
      ['Scenario', 'Score', 'Points Earned', 'Total Points', 'Correct Responses', 'Total Responses', 'Hotspots Count'],
      ...scenarioPerformance.map(scenario => [
        scenario.title,
        `${scenario.score}%`,
        scenario.earnedPoints,
        scenario.totalPoints,
        scenario.correctResponses,
        scenario.totalResponses,
        scenario.hotspots.length
      ]),
      [''],
      
      // Question-by-question analysis
      ['QUESTION-BY-QUESTION ANALYSIS'],
      ['Scenario', 'Question', 'Type', 'Answered', 'Correct', 'Points Earned', 'Response Time (s)', 'Your Answer', 'Correct Answer'],
      ...hotspotAnalysis.map(item => [
        item.scenarioTitle,
        item.hotspot.title,
        item.hotspot.type,
        item.isAnswered ? 'Yes' : 'No',
        item.isCorrect ? 'Yes' : 'No',
        item.pointsEarned,
        item.responseTime,
        item.choice?.text || 'Not answered',
        item.hotspot.choices?.find(c => c.correct)?.text || 'N/A'
      ])
    ]

    const csvContent = csvData.map(row => 
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `assessment-results-${assessment.title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const formatTime = (seconds?: number) => {
    if (!seconds) return "N/A"
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  
  // Helper functions for data analysis
  const getScenarioPerformance = () => {
    if (!assessment || !responses) return []
    
    return assessment.scenarios.map(scenario => {
      const scenarioResponses = responses.filter(response => 
        scenario.hotspots.some(hotspot => hotspot.id === response.hotspotId)
      )
      
      const correctResponses = scenarioResponses.filter(response => response.isCorrect)
      const totalPoints = scenario.hotspots.reduce((sum, hotspot) => sum + hotspot.points, 0)
      const earnedPoints = scenarioResponses.reduce((sum, response) => sum + response.pointsEarned, 0)
      const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0
      
      return {
        ...scenario,
        totalResponses: scenarioResponses.length,
        correctResponses: correctResponses.length,
        totalPoints,
        earnedPoints,
        score: Math.round(score)
      }
    })
  }

  const getHotspotAnalysis = () => {
    if (!assessment || !responses) return []
    
    const hotspotAnalysis: Array<{
      scenarioTitle: string
      hotspot: any
      response?: StudentResponse
      choice?: any
      isAnswered: boolean
      isCorrect: boolean
      responseTime: number
      pointsEarned: number
    }> = []
    
    assessment.scenarios.forEach(scenario => {
      scenario.hotspots.forEach(hotspot => {
        const response = responses.find(r => r.hotspotId === hotspot.id)
        const choice = hotspot.choices?.find(c => c.id === response?.choiceId)
        
        hotspotAnalysis.push({
          scenarioTitle: scenario.title,
          hotspot,
          response,
          choice,
          isAnswered: !!response,
          isCorrect: response?.isCorrect || false,
          responseTime: response?.responseTime || 0,
          pointsEarned: response?.pointsEarned || 0
        })
      })
    })
    
    return hotspotAnalysis
  }

  const getPerformanceStats = () => {
    if (!assessment || !responses) return null
    
    const totalHotspots = assessment.scenarios.reduce((sum, scenario) => sum + scenario.hotspots.length, 0)
    const answeredHotspots = responses.length
    const correctAnswers = responses.filter(r => r.isCorrect).length
    const totalPossiblePoints = assessment.scenarios.reduce((sum, scenario) => 
      sum + scenario.hotspots.reduce((hotspotSum, hotspot) => hotspotSum + hotspot.points, 0), 0
    )
    const earnedPoints = responses.reduce((sum, response) => sum + response.pointsEarned, 0)
    
    return {
      totalHotspots,
      answeredHotspots,
      correctAnswers,
      accuracy: answeredHotspots > 0 ? (correctAnswers / answeredHotspots) * 100 : 0,
      totalPossiblePoints,
      earnedPoints,
      pointsPercentage: totalPossiblePoints > 0 ? (earnedPoints / totalPossiblePoints) * 100 : 0
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    )
  }

  if (error || !assessment || !result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500 mb-4">{error || 'Results not found'}</p>
            <Button onClick={handleBackToAssessments}>
              Back to Assessments
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const scenarioPerformance = getScenarioPerformance()
  const hotspotAnalysis = getHotspotAnalysis()
  const performanceStats = getPerformanceStats()
  const passed = (result && assessment && performanceStats) ? performanceStats?.pointsPercentage >= assessment.passingScore:false

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <Button
              variant="outline"
              onClick={handleBackToAssessments}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Assessments
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Results</h1>
            <p className="text-gray-600">{assessment.title}</p>
            <p className="text-sm text-gray-500 mt-1">{assessment.description}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleDownloadResults}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            {result.attempts < assessment.maxAttempts && (
              <Button onClick={handleRetakeAssessment}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Results Overview */}
      <div className="grid gap-6 lg:grid-cols-4 mb-8">
          {/* Score Card */}
        <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {passed ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-600" />
                )}
                Final Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className={`text-6xl font-bold mb-4 ${performanceStats?.pointsPercentage && performanceStats.pointsPercentage > assessment.passingScore ? 'text-green-600' : 'text-red-600'}`}>
                  {performanceStats?.pointsPercentage ? Math.round(performanceStats.pointsPercentage) : 0}%
                </div>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Badge 
                    variant={passed ? 'default' : 'destructive'} 
                    className="text-lg px-4 py-2"
                  >
                    {passed ? 'PASSED' : 'FAILED'}
                  </Badge>
                </div>
                <Progress 
                  value={performanceStats?.pointsPercentage || 0} 
                  className="h-3 mb-2"
                />
                <p className="text-sm text-gray-500">
                  Passing Score: {assessment.passingScore}%
                </p>
              </div>
            </CardContent>
          </Card>

        {/* Performance Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Accuracy</span>
              <span className="font-medium">{performanceStats ? Math.round(performanceStats.accuracy) : 0}%</span>
              </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Questions</span>
              <span className="font-medium">{result.questionsCorrect}/{result.questionsCorrect + result.questionsIncorrect}</span>
              </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Items Found</span>
              <span className="font-medium">{result.itemsFound}/{result.totalItems}</span>
              </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Attempts</span>
              <span className="font-medium">{result.attempts}/{assessment.maxAttempts}</span>
              </div>
            </CardContent>
          </Card>

          {/* Time & Date */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Time & Date
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-gray-500">Time Taken</div>
                <div className="font-medium">{formatTime(result.completedDuration)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Completed</div>
                <div className="font-medium">
                  {result.completedAt ? new Date(result.completedAt).toLocaleDateString() : 'N/A'}
                </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Assessment Type</div>
              <Badge variant="outline" className="mt-1">
                {assessment.type}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis Tabs */}
      <Tabs defaultValue="scenarios" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Scenario Performance Breakdown
              </CardTitle>
              <CardDescription>
                Detailed analysis of your performance in each scenario
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scenarioPerformance.map((scenario, index) => (
                  <Card key={scenario.id} className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">{scenario.title}</CardTitle>
                          <CardDescription className="mt-1">
                            {scenario.description}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${scenario.score >= 70 ? 'text-green-600' : scenario.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {scenario.score}%
                          </div>
                          <div className="text-sm text-gray-500">
                            {scenario.earnedPoints}/{scenario.totalPoints} pts
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="text-lg font-bold text-blue-600">{scenario.totalResponses}</div>
                          <div className="text-xs text-gray-600">Total Responses</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <div className="text-lg font-bold text-green-600">{scenario.correctResponses}</div>
                          <div className="text-xs text-gray-600">Correct</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">{scenario.hotspots.length}</div>
                          <div className="text-xs text-gray-600">Hotspots</div>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <div className="text-lg font-bold text-orange-600">{scenario.estimatedDuration}m</div>
                          <div className="text-xs text-gray-600">Est. Duration</div>
                        </div>
                      </div>
                      <Progress value={scenario.score} className="h-2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Questions Tab */}
        <TabsContent value="questions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Question-by-Question Analysis
              </CardTitle>
              <CardDescription>
                Detailed breakdown of each question and your responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {hotspotAnalysis.map((item, index) => (
                  <Card key={`${item.hotspot.id}-${index}`} className={`border-l-4 ${item.isCorrect ? 'border-l-green-500' : item.isAnswered ? 'border-l-red-500' : 'border-l-gray-300'}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            {item.isCorrect ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : item.isAnswered ? (
                              <XCircle className="h-4 w-4 text-red-600" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-gray-400" />
                            )}
                            {item.hotspot.title}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            <span className="font-medium">{item.scenarioTitle}</span> • {item.hotspot.type}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${item.isCorrect ? 'text-green-600' : item.isAnswered ? 'text-red-600' : 'text-gray-400'}`}>
                            {item.pointsEarned}/{item.hotspot.points}
                          </div>
                          <div className="text-xs text-gray-500">points</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-700">{item.hotspot.content}</p>
                        </div>
                        
                        {item.hotspot.type === 'choice' && item.hotspot.choices && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-600">Options:</p>
                            <div className="space-y-1">
                              {item.hotspot.choices.map((choice) => (
                                <div 
                                  key={choice.id}
                                  className={`p-2 rounded text-sm ${
                                    choice.id === item.choice?.id 
                                      ? (choice.correct ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-red-100 text-red-800 border border-red-300')
                                      : (choice.correct ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-50 text-gray-600')
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${choice.correct ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    {choice.text}
                                    {choice.id === item.choice?.id && (
                                      <Badge variant="outline">Your Answer</Badge>
                                    )}
                                    {choice.correct && (
                                      <Badge variant="outline" className="text-green-600">Correct</Badge>
                                    )}
                                  </div>
                                  {choice.explanation && (
                                    <p className="text-xs text-gray-500 mt-1 ml-4">{choice.explanation}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
                          <span>Response Time: {item.responseTime}s</span>
                          <span>Type: {item.hotspot.type}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Overall Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{performanceStats?.correctAnswers || 0}</div>
                    <div className="text-sm text-gray-600">Correct</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{(performanceStats?.answeredHotspots || 0) - (performanceStats?.correctAnswers || 0)}</div>
                    <div className="text-sm text-gray-600">Incorrect</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Accuracy</span>
                    <span>{Math.round(performanceStats?.accuracy || 0)}%</span>
                  </div>
                  <Progress value={performanceStats?.accuracy || 0} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Points Earned</span>
                    <span>{performanceStats?.earnedPoints || 0}/{performanceStats?.totalPossiblePoints || 0}</span>
                  </div>
                  <Progress value={performanceStats?.pointsPercentage || 0} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="h-5 w-5" />
                  Time Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{formatTime(result.completedDuration)}</div>
                  <div className="text-sm text-gray-600">Total Time</div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Avg Response Time</span>
                    <span>{responses.length > 0 ? Math.round(responses.reduce((sum, r) => sum + r.responseTime, 0) / responses.length) : 0}s</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Fastest Response</span>
                    <span>{responses.length > 0 ? Math.min(...responses.map(r => r.responseTime)) : 0}s</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Slowest Response</span>
                    <span>{responses.length > 0 ? Math.max(...responses.map(r => r.responseTime)) : 0}s</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Assessment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-gray-500">Category</div>
                  <div className="font-medium">{assessment.category}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Difficulty</div>
                  <Badge variant={assessment.difficulty === 'easy' ? 'default' : assessment.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                    {assessment.difficulty}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Type</div>
                  <Badge variant="outline">{assessment.type}</Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Time Limit</div>
                  <div className="font-medium">{assessment.timeLimit ? `${assessment.timeLimit} minutes` : 'No limit'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Max Attempts</div>
                  <div className="font-medium">{assessment.maxAttempts}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Passing Score</div>
                  <div className="font-medium">{assessment.passingScore}%</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Attempt Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-gray-500">Attempt Number</div>
                  <div className="font-medium">{result.attempts}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Status</div>
                  <Badge variant={result.status === 'completed' ? 'default' : result.status === 'failed' ? 'destructive' : 'secondary'}>
                    {result.status}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Started</div>
                  <div className="font-medium">
                    {result.completedAt ? new Date(result.completedAt).toLocaleString() : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Completed</div>
                  <div className="font-medium">
                    {result.completedAt ? new Date(result.completedAt).toLocaleString() : 'N/A'}
                  </div>
                </div>
                {result.feedback && (
                  <div>
                    <div className="text-sm text-gray-500">Feedback</div>
                    <div className="font-medium text-sm">{result.feedback}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleDownloadResults}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Results
              </Button>
              {result.attempts < assessment.maxAttempts && (
                <Button 
                  className="w-full" 
                  onClick={handleRetakeAssessment}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retake Assessment
                </Button>
              )}
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleBackToAssessments}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Assessments
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
