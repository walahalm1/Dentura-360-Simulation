"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

import { AssessmentDetailsStep } from "@/components/assessment/assessment-details-step"
import { Assessment } from "@/types/assessment"
import { apiClient } from "@/lib/api-client"

export default function EditAssessmentPage() {
  const router = useRouter()
  const params = useParams()
  const assessmentId = params.id as string
  
  const [assessmentData, setAssessmentData] = useState<Assessment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAssessment = async () => {
      if (!assessmentId) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const assessment = await apiClient.assessments.getAssessmentById(assessmentId);
        if (assessment) {
          setAssessmentData(assessment);
        } else {
          setError("Assessment not found");
        }
      } catch (err) {
        console.error('Error fetching assessment:', err);
        setError('Failed to load assessment. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAssessment();
  }, [assessmentId]);

  const handleSave = async () => {
    if (!assessmentData) return;

    try {
      // Update the assessment with current timestamp
      const updatedAssessment = {
        ...assessmentData,
        updatedAt: new Date().toISOString()
      };
      
      await fetch(`/api/assessments/${assessmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedAssessment)
      });
      
      toast({
        title: "Success",
        description: "Assessment updated successfully"
      });
      
      router.push("/instructor/assessments");
    } catch (err) {
      console.error('Error updating assessment:', err);
      toast({
        title: "Error",
        description: "Failed to update assessment",
        variant: "destructive"
      });
    }
  };

  const handleCancel = () => {
    router.push("/instructor/assessments")
  }

  const updateAssessmentData = (updates: Partial<Assessment>) => {
    if (assessmentData) {
      setAssessmentData(prev => prev ? { ...prev, ...updates } : null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Loading assessment...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Link href="/instructor/assessments">
            <Button>Back to Assessments</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!assessmentData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Assessment Not Found</h2>
          <p className="text-muted-foreground mb-4">The assessment you're looking for doesn't exist.</p>
          <Link href="/instructor/assessments">
            <Button>Back to Assessments</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/instructor/assessments">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Edit Assessment</h1>
          <p className="text-muted-foreground">
            Update the details for "{assessmentData.title}"
          </p>
        </div>
      </div>

      {/* Assessment Details Form */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AssessmentDetailsStep 
            data={assessmentData} 
            onUpdate={updateAssessmentData} 
          />
        </div>

        {/* Actions Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-4">
            <div className="bg-card border rounded-lg p-4">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-3">
                <Button 
                  onClick={handleSave}
                  className="w-full"
                  disabled={!assessmentData.title.trim() || !assessmentData.description.trim()}
                >
                  Save Changes
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                  className="w-full"
                >
                  Cancel
                </Button>
              </div>
            </div>

            {/* Assessment Info */}
            <div className="bg-muted/50 border rounded-lg p-4">
              <h3 className="font-semibold mb-3">Assessment Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="capitalize">{assessmentData.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{new Date(assessmentData.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span>{new Date(assessmentData.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Scenarios:</span>
                  <span>{assessmentData.scenarioCount || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}