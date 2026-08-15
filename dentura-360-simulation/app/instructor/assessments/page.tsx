"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, FileText, AlertCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import type { Assessment } from "@/types/assessment"
import { apiClient } from "@/lib/api-client"

export default function AssessmentsPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  // Fetch assessments from API
  useEffect(() => {
    // console.log("the data  before:")

    const fetchAssessments = async () => {
      if (!user?.id) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await apiClient.assessments.getAssessments({
          createdBy: user.id
        });
        console.log("Fetched assessments:", data);
        
        // Fetch scenarios for each assessment
        const assessmentsWithScenarios = await Promise.all(
          (data as Assessment[]).map(async (assessment: Assessment) => {
            try {
              const scenarios = await apiClient.assessments.getAssessmentWithScenarios(assessment.id) as any;
              return {
                ...assessment,
                scenarios: scenarios.scenarios || []
              };
            } catch (error) {
              console.error(`Failed to fetch scenarios for assessment ${assessment.id}:`, error);
              return {
                ...assessment,
                scenarios: []
              };
            }
          })
        );
        
        setAssessments(assessmentsWithScenarios);
      } catch (err) {
        console.error('Error fetching assessments:', err);
        setError('Failed to load assessments. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAssessments();
  }, [user?.id]);

  const filteredAssessments = assessments.filter((assessment) => {
    const matchesSearch =
      assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assessment.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this assessment?")) {
      try {
        await fetch(`/api/assessments/${id}`, {
          method: 'DELETE',
        });
        // Remove from local state
        setAssessments(prev => prev.filter(assessment => assessment.id !== id));
      } catch (err) {
        console.error('Error deleting assessment:', err);
        alert('Failed to delete assessment. Please try again.');
      }
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageHeader
        title="Assessment Configuration"
        icon={<FileText className="h-6 w-6 text-blue-600" />}
        backHref="/instructor"
        backLabel="Dashboard"
        actionHref="/instructor/assessments/create"
        actionLabel="Create Assessment"
        actionIcon={<Plus className="h-4 w-4" />}
        description="Create and manage assessments for your simulations"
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

        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                  <span className="ml-2 text-gray-500">Loading assessments...</span>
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
                <p className="text-muted-foreground">No assessments found matching your criteria.</p>
                <Link href="/instructor/assessments/create">
                  <Button className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Assessment
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredAssessments.map((assessment) => (
                <Card key={assessment.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <CardTitle className="text-xl">{assessment.title}</CardTitle>
                        <CardDescription>{assessment.description}</CardDescription>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <div>
                            Category: {assessment.category}
                          </div>
                          <div>
                            Difficulty: {assessment.difficulty}
                          </div>
                          <div>
                            Time Limit: {assessment.timeLimit ? `${assessment.timeLimit} min` : "No limit"}
                          </div>
                          <div>
                            Max Attempts: {assessment.maxAttempts}
                          </div>
                          <div>
                            Passing Score: {assessment.passingScore}%
                          </div>
                          <div>
                            Scenarios: {assessment.scenarios?.length || 0}
                          </div>
                        </div>
                        
                        {/* Scenario Names */}
                        <div className="mt-3">
                          <div className="text-sm font-medium text-gray-700 mb-2">Scenarios:</div>
                          {assessment.scenarios && assessment.scenarios.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {assessment.scenarios.map((scenario, index) => (
                                <span
                                  key={scenario.id}
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {index + 1}. {scenario.title}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500 italic">No scenarios added yet</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/instructor/assessments/edit/${assessment.id}`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(assessment.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}