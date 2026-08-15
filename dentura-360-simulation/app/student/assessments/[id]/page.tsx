"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { Assessment } from "@/types/assessment"
import { apiClient } from "@/lib/api-client"

export default function AssessmentDetailsPage() {
  const params = useParams()
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        setLoading(true)
        const data = await apiClient.assessments.getAssessmentById(params.id as string)
        setAssessment(data as Assessment)
      } catch (err) {
        console.error("Error fetching assessment:", err)
        setError("Failed to load assessment details")
      } finally {
        setLoading(false)
      }
    }

    fetchAssessment()
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (error || !assessment) {
    return (
      <Card className="max-w-2xl mx-auto mt-8">
        <CardContent className="pt-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
          <p className="text-gray-500">{error || "Assessment not found"}</p>
          <Link href="/student/assessments">
            <Button variant="outline" className="mt-4">
              Back to Assessments
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>{assessment.title}</CardTitle>
          <CardDescription>{assessment.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Category:</span> {assessment.category}
              </div>
              <div>
                <span className="font-medium">Difficulty:</span> {assessment.difficulty}
              </div>
              <div>
                <span className="font-medium">Time Limit:</span> {assessment.timeLimit ? `${assessment.timeLimit} minutes` : "No limit"}
              </div>
              <div>
                <span className="font-medium">Passing Score:</span> {assessment.passingScore}%
              </div>
              <div>
                <span className="font-medium">Maximum Attempts:</span> {assessment.maxAttempts}
              </div>
              <div>
                <span className="font-medium">Number of Scenarios:</span> {assessment.scenarios?.length || 0}
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6">
              <Link href="/student/assessments">
                <Button variant="outline">Back</Button>
              </Link>
              <Link href={`/student/assessments/${assessment.id}/take`}>
                <Button>Start Assessment</Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
