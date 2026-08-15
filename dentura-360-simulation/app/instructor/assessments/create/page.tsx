"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { ProgressStepper } from "@/components/assessment/progress-stepper"
import { AssessmentDetailsStep } from "@/components/assessment/assessment-details-step"
import { ScenariosManagementStep } from "@/components/assessment/scenarios-management-step"
import { HotspotsManagementStep } from "@/components/assessment/hotspots-management-step"
import { ReviewStep } from "@/components/assessment/review-step"
import { ActionsSidebar } from "@/components/assessment/actions-sidebar"
import { Assessment, Step } from "@/types/assessment"
import { apiClient } from "@/lib/api-client"
import { toast } from "@/hooks/use-toast"

export default function CreateAssessmentPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSaving, setIsSaving] = useState(false)
  const [assessmentData, setAssessmentData] = useState<Assessment>({
    id: "",
    title: "",
    description: "",
    category: "",
    difficulty: "medium",
    timeLimit: 30,
    maxAttempts: 3,
    passingScore: 70,
    showResults: "after_completion",
    allowReview: true,
    adaptiveEnabled: false,
    adaptiveDifficultyAdjustment: false,
    adaptivePersonalizedFeedback: false,
    adaptiveSequencing: false,
    availableFrom: new Date().toISOString(),
    dueDate: new Date().toISOString(),
    createdBy: "instructor1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: [],
    status: "draft",
    type: "simulation",
    scenarios: [],
  })

  const steps: Step[] = [
    { number: 1, title: "Assessment Details", description: "Basic information" },
    { number: 2, title: "Add Scenarios", description: "Create scenes" },
    { number: 3, title: "Manage Hotspots", description: "Add hotspots to scenarios" },
    { number: 4, title: "Review & Publish", description: "Final review" },
  ]

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSave = async (status: "draft" | "published") => {
    if (!assessmentData.title.trim()) {
      toast({
        title: "Error",
        description: "Assessment title is required",
        variant: "destructive"
      })
      return
    }

    setIsSaving(true)
    
    try {
      // Prepare assessment data for API
      const assessmentToSave = {
        title: assessmentData.title,
        description: assessmentData.description,
        category: assessmentData.category,
        difficulty: assessmentData.difficulty,
        timeLimit: assessmentData.timeLimit,
        maxAttempts: assessmentData.maxAttempts,
        passingScore: assessmentData.passingScore,
        showResults: assessmentData.showResults,
        allowReview: assessmentData.allowReview,
        adaptiveEnabled: assessmentData.adaptiveEnabled,
        adaptiveDifficultyAdjustment: assessmentData.adaptiveDifficultyAdjustment,
        adaptivePersonalizedFeedback: assessmentData.adaptivePersonalizedFeedback,
        adaptiveSequencing: assessmentData.adaptiveSequencing,
        availableFrom: assessmentData.availableFrom,
        dueDate: assessmentData.dueDate,
        tags: assessmentData.tags,
        status: status,
        type: assessmentData.type,
        scenarios: assessmentData.scenarios
      }

      const createdAssessment = await apiClient.assessments.createAssessment(assessmentToSave)
      
      toast({
        title: "Success",
        description: `Assessment ${status === 'draft' ? 'saved as draft' : 'published'} successfully`
      })
      
      router.push("/instructor/assessments")
    } catch (error) {
      console.error('Error creating assessment:', error)
      toast({
        title: "Error",
        description: "Failed to create assessment. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const updateAssessmentData = (updates: Partial<Assessment>) => {
    setAssessmentData((prev) => ({ ...prev, ...updates }))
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
          <h1 className="text-3xl font-bold">Create Assessment</h1>
          <p className="text-muted-foreground">
            Step {currentStep} of {steps.length}: {steps[currentStep - 1].title}
          </p>
        </div>
      </div>

        {/* Progress Bar */}
      <ProgressStepper steps={steps} currentStep={currentStep} />

      {/* Step Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {currentStep === 1 && <AssessmentDetailsStep data={assessmentData} onUpdate={updateAssessmentData} />}
          {currentStep === 2 && <ScenariosManagementStep data={assessmentData} onUpdate={updateAssessmentData} />}
          {currentStep === 3 && <HotspotsManagementStep data={assessmentData} onUpdate={updateAssessmentData} />}
          {currentStep === 4 && <ReviewStep data={assessmentData} />}
          </div>

          {/* Actions Sidebar */}
        <ActionsSidebar
          currentStep={currentStep}
          totalSteps={steps.length}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onSave={handleSave}
          assessmentData={assessmentData}
          isSaving={isSaving}
        />
      </div>
    </div>
  )
}
