"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { 
  Clock, 
  Users, 
  Award, 
  Play, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Search,
  Filter,
  Calendar,
  Loader2,
  RotateCw
} from "lucide-react"
import { RootState } from "@/store/store"
import { Assessment, AssessmentResult } from "@/types/assessment"
import Link from "next/link"
import { apiClient } from "@/lib/api-client"
import { Separator } from "@/components/ui/separator"

export default function StudentAssessmentsPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [results, setResults] = useState<AssessmentResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "available" | "completed" | "in_progress">("all")
  const [filterDifficulty, setFilterDifficulty] = useState<"all" | "easy" | "medium" | "hard">("all")

  // Get current date for availability checking
  const now = new Date()
  
  // Fetch assessments and results from API
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Fetch published assessments
        const assessmentsData = await apiClient.assessments.getAssessments({ status: 'published' });
        
        // Fetch student results
        const resultsData = await apiClient.assessmentResults.getStudentResults(user.id);
        
        setAssessments(assessmentsData as Assessment[]);
        setResults(resultsData as AssessmentResult[]);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load assessments. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [user?.id]);
  
  // Use fetched results
  const allStudentResults = results;

  // Filter assessments based on search and filters
  const filteredAssessments = assessments.filter(assessment => {
    // Only show published assessments
    if (assessment.status !== "published") return false

    // Check if assessment is available (between availableFrom and dueDate)
    const availableFrom = assessment.availableFrom ? new Date(assessment.availableFrom) : new Date(0)
    const dueDate = assessment.dueDate ? new Date(assessment.dueDate) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
    const isAvailable = now >= availableFrom && now <= dueDate

    // Search filter
    const matchesSearch = 
      assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assessment.description && assessment.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (assessment.category && assessment.category.toLowerCase().includes(searchTerm.toLowerCase()))

    // Status filter
    const studentResult = allStudentResults.find(r => r.assessmentId === assessment.id && r.studentId === user?.id)
    let statusMatch = true
    
    if (filterStatus === "available") {
      statusMatch = isAvailable && !studentResult
    } else if (filterStatus === "completed") {
      statusMatch = studentResult?.status === "completed"
    } else if (filterStatus === "in_progress") {
      statusMatch = studentResult?.status === "in_progress"
    }

    // Difficulty filter
    const difficultyMatch = filterDifficulty === "all" || assessment.difficulty === filterDifficulty

    return matchesSearch && statusMatch && difficultyMatch && isAvailable
  })

  const getAssessmentStatus = (assessment: Assessment) => {
    const studentResult = allStudentResults.find(r => r.assessmentId === assessment.id && r.studentId === user?.id)
    
    if (!studentResult) {
      return {
        status: "available",
        label: "Available",
        icon: Play,
        color: "default"
      }
    }

    switch (studentResult.status) {
      case "completed":
        return {
          status: "completed",
          label: "Completed",
          icon: CheckCircle,
          color: "success"
        }
      case "in_progress":
        return {
          status: "in_progress", 
          label: "In Progress",
          icon: AlertCircle,
          color: "warning"
        }
      case "failed":
        return {
          status: "failed",
          label: "Failed",
          icon: XCircle,
          color: "destructive"
        }
      default:
        return {
          status: "available",
          label: "Available", 
          icon: Play,
          color: "default"
        }
    }
  }

  const getScoreColor = (score: number, passingScore: number) => {
    if (score >= passingScore) return "text-green-600"
    if (score >= passingScore * 0.8) return "text-yellow-600"
    return "text-red-600"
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Assessments</h1>
        <p className="text-gray-600">
          View and take your assigned assessments
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search assessments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Difficulty Filter */}
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">Loading assessments...</span>
        </div>
      ) : error ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-red-500 mb-4">
              <AlertCircle className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500">{error}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : filteredAssessments.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-gray-400 mb-4">
              <Award className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assessments found</h3>
            <p className="text-gray-500">
              {searchTerm || filterStatus !== "all" || filterDifficulty !== "all"
                ? "Try adjusting your search or filters."
                : "You don't have any assessments assigned yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAssessments.map((assessment) => {
            const assessmentStatus = getAssessmentStatus(assessment)
            const studentResult = allStudentResults.find(r => r.assessmentId === assessment.id && r.studentId === user?.id)
            const StatusIcon = assessmentStatus.icon
            const canRetake = studentResult && assessment.maxAttempts > studentResult.attempts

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
                    <Badge 
                      variant={assessment.difficulty === 'easy' ? 'default' : assessment.difficulty === 'medium' ? 'secondary' : 'destructive'}
                    >
                      {assessment.difficulty}
                    </Badge>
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
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {assessment.dueDate ? formatDate(assessment.dueDate) : 'No due date'}</span>
                    </div>
                  </div>

                  {/* Student Result */}
                  {studentResult && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Your Score</span>
                        <span className={`font-bold ${getScoreColor(studentResult.score, assessment.passingScore)}`}>
                          {studentResult.score}%
                        </span>
                      </div>
                      <Progress 
                        value={studentResult.score} 
                        className="h-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Passing: {assessment.passingScore}%</span>
                        <span>Attempts: {studentResult.attempts}/{assessment.maxAttempts}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex-1"></div>
                  <Separator />

                  {/* Status and Action */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <StatusIcon className={`w-4 h-4 ${
                      assessmentStatus.color === 'success' ? 'text-green-600' :
                      assessmentStatus.color === 'warning' ? 'text-yellow-600' :
                      assessmentStatus.color === 'destructive' ? 'text-red-600' :
                      'text-blue-600'
                    }`} />
                      <span className="text-sm font-medium">{assessmentStatus.label}</span>
                    </div>

                    <div className="flex gap-2">
                      {assessmentStatus.status === "available" && (
                        <Link href={`/student/assessments/${assessment.id}/take`}>
                          <Button size="sm">
                            <Play className="w-4 h-4 mr-1" />
                            Start
                          </Button>
                        </Link>
                      )}
                      {assessmentStatus.status === "in_progress" && (
                        <Link href={`/student/assessments/${assessment.id}/take`}>
                          <Button size="sm" variant="outline">
                            <Play className="w-4 h-4 mr-1" />
                            Continue
                          </Button>
                        </Link>
                      )}
                      {assessmentStatus.status === "completed" && assessment.allowReview && (
                        <Link href={`/student/assessments/${assessment.id}/results`}>
                          <Button size="sm" variant="outline">
                            Review
                          </Button>
                        </Link>
                      )}
                      {canRetake && (
                        <Link href={`/student/assessments/${assessment.id}/take`}>
                          <Button size="sm" variant="outline">
                            <RotateCw className="w-4 h-4 mr-1" />
                            Retake
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
