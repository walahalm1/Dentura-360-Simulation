"use client"

import { useState, useEffect } from "react"
import { useAppSelector } from "@/store/hooks"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Star, Loader2, AlertCircle, TrendingUp, Users, FileText } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { apiClient } from "@/lib/api-client"
import type { Assessment } from "@/types/assessment"

interface Rating {
  id: string
  assessmentId: string
  assessmentResultId: string
  studentId: string
  rating: number
  note?: string | null
  createdAt: string
  updatedAt: string
  studentFirstName?: string
  studentLastName?: string
}

interface AssessmentWithRatings extends Assessment {
  ratings: Rating[]
  averageRating: number | null
  ratingCount: number
}

export default function InstructorRatingsPage() {
  const { user } = useAppSelector((state) => state.auth)
  const [assessments, setAssessments] = useState<AssessmentWithRatings[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedAssessment, setExpandedAssessment] = useState<string | null>(null)

  useEffect(() => {
    const fetchRatings = async () => {
      if (!user?.id) return

      setIsLoading(true)
      setError(null)

      try {
        // Fetch all assessments created by the instructor
        const assessmentsData = await apiClient.assessments.getAssessments({
          createdBy: user.id
        }) as Assessment[]

        // Fetch ratings and stats for each assessment
        const assessmentsWithRatings = await Promise.all(
          assessmentsData.map(async (assessment) => {
            try {
              // Fetch rating statistics
              const stats = await apiClient.assessmentRatings.getRatingStats(assessment.id) as {
                averageRating: number | null
                ratingCount: number
                hasRatings: boolean
              }

              // Fetch individual ratings (now includes student names from API)
              let ratings: Rating[] = []
              if (stats.hasRatings) {
                ratings = await apiClient.assessmentRatings.getAssessmentRatings(assessment.id) as Rating[]
              }

              return {
                ...assessment,
                ratings,
                averageRating: stats.averageRating,
                ratingCount: stats.ratingCount
              }
            } catch (err) {
              console.error(`Error fetching ratings for assessment ${assessment.id}:`, err)
              return {
                ...assessment,
                ratings: [],
                averageRating: null,
                ratingCount: 0
              }
            }
          })
        )

        setAssessments(assessmentsWithRatings)
      } catch (err) {
        console.error('Error fetching ratings:', err)
        setError('Failed to load ratings. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRatings()
  }, [user?.id])

  const filteredAssessments = assessments.filter((assessment) => {
    const matchesSearch =
      assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assessment.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5'
    }
    
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const getRatingLabel = (rating: number) => {
    const labels: Record<number, string> = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    }
    return labels[rating] || 'Unknown'
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageHeader
        title="Assessment Ratings"
        icon={<Star className="h-6 w-6 text-yellow-500" />}
        backHref="/instructor"
        backLabel="Dashboard"
        description="View student ratings and feedback for your assessments"
      />

      <div className="space-y-6">
        {/* Search Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search assessments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Assessments</p>
                    <p className="text-2xl font-bold text-gray-900">{assessments.length}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {assessments.reduce((sum, a) => sum + a.ratingCount, 0)}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Overall Average</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(() => {
                        const ratedAssessments = assessments.filter(a => a.averageRating !== null)
                        if (ratedAssessments.length === 0) return 'N/A'
                        const total = ratedAssessments.reduce((sum, a) => sum + (a.averageRating || 0), 0)
                        return ratedAssessments.length > 0
                          ? (total / ratedAssessments.length).toFixed(1)
                          : 'N/A'
                      })()}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Assessments List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                  <span className="ml-2 text-gray-500">Loading ratings...</span>
                </div>
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="text-red-500 mb-4">
                  <AlertCircle className="w-12 h-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
                <p className="text-gray-500">{error}</p>
              </CardContent>
            </Card>
          ) : filteredAssessments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No assessments found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredAssessments.map((assessment) => (
                <Card key={assessment.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="space-y-2 flex-1">
                        <CardTitle className="text-xl">{assessment.title}</CardTitle>
                        <CardDescription>{assessment.description}</CardDescription>
                        
                        {/* Rating Summary */}
                        <div className="flex items-center gap-6 pt-2">
                          {assessment.ratingCount > 0 ? (
                            <>
                              <div className="flex items-center gap-2">
                                {renderStars(Math.round(assessment.averageRating || 0), 'md')}
                                <span className="text-sm font-semibold text-gray-700">
                                  {assessment.averageRating?.toFixed(1) || '0.0'}
                                </span>
                              </div>
                              <span className="text-sm text-gray-500">
                                {assessment.ratingCount} {assessment.ratingCount === 1 ? 'rating' : 'ratings'}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-gray-500">No ratings yet</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Individual Ratings */}
                  {assessment.ratingCount > 0 && (
                    <CardContent>
                      <button
                        onClick={() =>
                          setExpandedAssessment(
                            expandedAssessment === assessment.id ? null : assessment.id
                          )
                        }
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {expandedAssessment === assessment.id
                          ? 'Hide individual ratings'
                          : `View ${assessment.ratingCount} ${assessment.ratingCount === 1 ? 'rating' : 'ratings'}`}
                      </button>

                      {expandedAssessment === assessment.id && (
                        <div className="mt-4 space-y-3 pt-4 border-t">
                          {assessment.ratings.map((rating) => (
                            <div
                              key={rating.id}
                              className="p-3 bg-gray-50 rounded-lg space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div>
                                    {renderStars(rating.rating, 'sm')}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      {rating.studentFirstName && rating.studentLastName
                                        ? `${rating.studentFirstName} ${rating.studentLastName}`
                                        : 'Anonymous Student'}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {getRatingLabel(rating.rating)} •{' '}
                                      {new Date(rating.createdAt).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-lg font-bold text-gray-700">
                                    {rating.rating}/5
                                  </span>
                                </div>
                              </div>
                              {rating.note && (
                                <div className="mt-2 pt-2 border-t border-gray-200">
                                  <p className="text-xs font-medium text-gray-700 mb-1">Note:</p>
                                  <p className="text-xs text-gray-600 whitespace-pre-wrap">{rating.note}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

