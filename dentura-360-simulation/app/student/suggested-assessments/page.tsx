"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Lightbulb, 
  TrendingUp, 
  Target, 
  BookOpen, 
  Award, 
  Clock, 
  Users, 
  Play, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Loader2,
  BarChart3,
  Star,
  ArrowRight,
  Brain,
  Zap
} from "lucide-react"
import { RootState } from "@/store/store"
import { Assessment } from "@/types/assessment"
import Link from "next/link"
import { apiClient } from "@/lib/api-client"

interface SuggestedAssessment extends Assessment {
  reason: string
  priority: 'high' | 'medium' | 'low'
  category: 'improvement' | 'progression' | 'advancement' | 'exploration' | 'general' | 'beginner'
}

interface PerformanceAnalysis {
  overallScore: number
  averageScore: number
  weakAreas: string[]
  strongAreas: string[]
  difficultyPerformance: {
    easy: { attempts: number, averageScore: number, passed: number }
    medium: { attempts: number, averageScore: number, passed: number }
    hard: { attempts: number, averageScore: number, passed: number }
  }
  categoryPerformance: Record<string, { attempts: number, averageScore: number, passed: number }>
  hasHistory: boolean
  message: string
}

export default function SuggestedAssessmentsPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const [suggestions, setSuggestions] = useState<SuggestedAssessment[]>([])
  const [analysis, setAnalysis] = useState<PerformanceAnalysis | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!user?.id) return
      
      setIsLoading(true)
      setError(null)
      
      try {
        const response = await fetch('/api/suggested-assessments', {
          headers: {
            'x-user-id': user.id,
            'x-user-role': 'student'
          }
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch suggestions')
        }
        
        const data = await response.json()
        setSuggestions(data.suggestions || [])
        setAnalysis(data.analysis || null)
      } catch (err) {
        console.error('Error fetching suggestions:', err)
        setError('Failed to load suggested assessments. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchSuggestions()
  }, [user?.id])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
      default: return 'outline'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'improvement': return Target
      case 'progression': return TrendingUp
      case 'advancement': return Star
      case 'exploration': return BookOpen
      case 'general': return Award
      case 'beginner': return Play
      default: return Lightbulb
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'improvement': return 'text-red-600 bg-red-50'
      case 'progression': return 'text-blue-600 bg-blue-50'
      case 'advancement': return 'text-purple-600 bg-purple-50'
      case 'exploration': return 'text-green-600 bg-green-50'
      case 'general': return 'text-gray-600 bg-gray-50'
      case 'beginner': return 'text-orange-600 bg-orange-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    })
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your personalized suggestions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Suggested Assessments</h1>
        <p className="text-gray-600">
          Personalized recommendations based on your performance
        </p>
      </div>

      {/* Performance Analysis */}
      {analysis && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-600" />
              Performance Analysis
            </CardTitle>
            <CardDescription>
              {analysis.message}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{analysis.averageScore}%</div>
                <div className="text-sm text-gray-600">Average Score</div>
              </div>
              
              {analysis.strongAreas.length > 0 && (
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{analysis.strongAreas.length}</div>
                  <div className="text-sm text-gray-600">Strong Areas</div>
                </div>
              )}
              
              {analysis.weakAreas.length > 0 && (
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{analysis.weakAreas.length}</div>
                  <div className="text-sm text-gray-600">Areas to Improve</div>
                </div>
              )}
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {Object.values(analysis.difficultyPerformance).reduce((sum, diff) => sum + diff.attempts, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Attempts</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suggestions Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Suggestions</TabsTrigger>
          <TabsTrigger value="high">High Priority</TabsTrigger>
          <TabsTrigger value="improvement">Improvement</TabsTrigger>
          <TabsTrigger value="progression">Progression</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <SuggestedAssessmentsList suggestions={suggestions} />
        </TabsContent>

        <TabsContent value="high" className="space-y-6">
          <SuggestedAssessmentsList suggestions={suggestions.filter(s => s.priority === 'high')} />
        </TabsContent>

        <TabsContent value="improvement" className="space-y-6">
          <SuggestedAssessmentsList suggestions={suggestions.filter(s => s.category === 'improvement')} />
        </TabsContent>

        <TabsContent value="progression" className="space-y-6">
          <SuggestedAssessmentsList suggestions={suggestions.filter(s => s.category === 'progression')} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SuggestedAssessmentsList({ suggestions }: { suggestions: SuggestedAssessment[] }) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
      default: return 'outline'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'improvement': return Target
      case 'progression': return TrendingUp
      case 'advancement': return Star
      case 'exploration': return BookOpen
      case 'general': return Award
      case 'beginner': return Play
      default: return Lightbulb
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'improvement': return 'text-red-600 bg-red-50'
      case 'progression': return 'text-blue-600 bg-blue-50'
      case 'advancement': return 'text-purple-600 bg-purple-50'
      case 'exploration': return 'text-green-600 bg-green-50'
      case 'general': return 'text-gray-600 bg-gray-50'
      case 'beginner': return 'text-orange-600 bg-orange-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }

  if (suggestions.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <div className="text-gray-400 mb-4">
            <Lightbulb className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No suggestions available</h3>
          <p className="text-gray-500">
            Complete some assessments to get personalized recommendations.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {suggestions.map((assessment) => {
        const CategoryIcon = getCategoryIcon(assessment.category)
        
        return (
          <Card key={assessment.id} className="hover:shadow-lg transition-shadow h-full flex flex-col">
            <CardHeader className="border-b-1">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{assessment.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {assessment.description}
                  </CardDescription>
                </div>
                <div className="flex flex-col gap-2">
                  <Badge 
                    variant={getPriorityColor(assessment.priority)}
                  >
                    {assessment.priority} priority
                  </Badge>
                  <Badge 
                    variant={assessment.difficulty === 'easy' ? 'default' : assessment.difficulty === 'medium' ? 'secondary' : 'destructive'}
                  >
                    {assessment.difficulty}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 flex-1 flex flex-col">
              {/* Assessment Info */}
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  <span>Category: {assessment.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>
                    {assessment.timeLimit ? `${assessment.timeLimit} min` : "No time limit"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{assessment.scenarioCount} scenarios</span>
                </div>
              </div>

              {/* Suggestion Reason */}
              <div className={`p-3 rounded-lg ${getCategoryColor(assessment.category)}`}>
                <div className="flex items-center gap-2 mb-1">
                  <CategoryIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Why this assessment?</span>
                </div>
                <p className="text-sm">{assessment.reason}</p>
              </div>

              <div className="flex-1"></div>

              {/* Action Button */}
              <div className="pt-4 border-t">
                <Link href={`/student/assessments/${assessment.id}/take`}>
                  <Button className="w-full">
                    <Play className="w-4 h-4 mr-2" />
                    Start Assessment
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
