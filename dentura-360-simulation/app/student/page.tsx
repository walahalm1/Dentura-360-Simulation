"use client"

import { useEffect, useState } from "react"
import { useAppSelector } from "@/store/hooks"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp, 
  Play, 
  CheckCircle,
  AlertCircle,
  XCircle,
  FileText,
  BarChart3,
  Lightbulb,
  Brain
} from "lucide-react"
import Link from "next/link"
import { apiClient } from "@/lib/api-client"
import { 
  isAssessmentPassed, 
  getResultBadgeVariant, 
  getResultStatusText, 
  calculateAssessmentStats,
  formatDate 
} from "@/lib/assessment-helpers"

interface Assessment {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  timeLimit?: number
  maxAttempts: number
  passingScore: number
  status: 'draft' | 'published' | 'archived'
  availableFrom?: string
  dueDate?: string
  scenarioCount: number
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
}

export default function StudentDashboard() {
  const { user } = useAppSelector((state) => state.auth)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [results, setResults] = useState<AssessmentResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch published assessments
        const assessmentsData = await apiClient.assessments.getAssessments({ status: 'published' })
        setAssessments((assessmentsData as Assessment[]) || [])

        // Fetch student's assessment results
        if (user?.id) {
          const resultsData = await apiClient.assessmentResults.getStudentResults(user.id)
          setResults((resultsData as AssessmentResult[]) || [])
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  // Get current date for availability checking
  const now = new Date()

  // Filter published assessments that are available
  const availableAssessments = assessments.filter(assessment => {
    if (assessment.status !== "published") return false
    if (assessment.availableFrom) {
      const availableFrom = new Date(assessment.availableFrom)
      if (now < availableFrom) return false
    }
    if (assessment.dueDate) {
      const dueDate = new Date(assessment.dueDate)
      if (now > dueDate) return false
    }
    return true
  })

  // Calculate statistics using helper functions
  const stats = calculateAssessmentStats(results, assessments)
  const { completed: completedAssessments, inProgress: inProgressAssessments, averageScore } = stats

  // Get recent activity (last 5 results)
  const recentActivity = results
    .filter(result => result.completedAt)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
    .slice(0, 5)


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.firstName}!
        </h2>
        <p className="text-gray-600">
          Continue your learning journey with interactive assessments and simulations.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-green-500 p-3 rounded-lg mr-4">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Available Assessments</p>
                <p className="text-2xl font-bold text-gray-900">{availableAssessments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-blue-500 p-3 rounded-lg mr-4">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedAssessments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-yellow-500 p-3 rounded-lg mr-4">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{inProgressAssessments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-orange-500 p-3 rounded-lg mr-4">
                <Award className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {isNaN(averageScore) ? 'N/A' : `${averageScore}%`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-4">
        {/* Available Assessments */}
        <Card>
          <CardHeader>
            <CardTitle>Available Assessments</CardTitle>
            <CardDescription>
              Assessments you can start taking
            </CardDescription>
          </CardHeader>
          <CardContent>
            {availableAssessments.length === 0 ? (
              <div className="text-center py-6">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No assessments available at the moment.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {availableAssessments.slice(0, 3).map((assessment) => {
                  const studentResult = results.find(r => r.assessmentId === assessment.id)
                  
                  return (
                    <div key={assessment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium">{assessment.title}</h4>
                        <p className="text-sm text-gray-500">{assessment.category}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={assessment.difficulty === 'easy' ? 'default' : assessment.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                            {assessment.difficulty}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {assessment.timeLimit ? `${assessment.timeLimit} min` : "No time limit"}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {studentResult ? (
                          <Badge variant={getResultBadgeVariant(studentResult, assessment)}>
                            {getResultStatusText(studentResult, assessment)}
                          </Badge>
                        ) : (
                          <Link href={`/student/assessments/${assessment.id}/take`}>
                            <Button size="sm">
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                })}
                {availableAssessments.length > 3 && (
                  <div className="text-center pt-2">
                    <Link href="/student/assessments">
                      <Button variant="outline" size="sm">
                        View All Assessments
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Your latest assessment results
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-center py-6">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No activity yet. Start taking assessments!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((result) => {
                  const assessment = assessments.find(a => a.id === result.assessmentId)
                  if (!assessment) return null

                  return (
                    <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium">{assessment.title}</h4>
                        <p className="text-sm text-gray-500">
                          Completed on {formatDate(result.completedAt!)}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500">
                            Attempt {result.attempts} of {assessment.maxAttempts}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold`}>
                          {result.score}
                        </div>
                        {/* <Badge variant={getResultBadgeVariant(result, assessment)}>
                          {getResultStatusText(result, assessment)}
                        </Badge> */}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Get started with your learning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/student/assessments">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center">
                <FileText className="h-6 w-6 mb-2" />
                <span>View Assessments</span>
              </Button>
            </Link>
            <Link href="/student/suggested-assessments">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center">
                <Lightbulb className="h-6 w-6 mb-2" />
                <span>Suggested</span>
              </Button>
            </Link>
            <Link href="/student/analytics">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center">
                <Brain className="h-6 w-6 mb-2" />
                <span>Analytics</span>
              </Button>
            </Link>
            <Link href="/student/progress">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center">
                <TrendingUp className="h-6 w-6 mb-2" />
                <span>Progress</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
