import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, ArrowRight, Save, Check } from "lucide-react"
import { Assessment } from "@/types/assessment"

interface ActionsSidebarProps {
  currentStep: number
  totalSteps: number
  onPrevious: () => void
  onNext: () => void
  onSave: (status: "draft" | "published") => void
  assessmentData: Assessment
  isSaving?: boolean
}

export function ActionsSidebar({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSave,
  assessmentData,
  isSaving = false,
}: ActionsSidebarProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {currentStep > 1 && (
            <Button onClick={onPrevious} variant="outline" className="w-full bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
          )}

          {currentStep < totalSteps ? (
            <Button onClick={onNext} className="w-full">
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <div className="space-y-2">
              <Button 
                onClick={() => onSave("draft")} 
                variant="outline" 
                className="w-full"
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save as Draft"}
              </Button>
              <Button 
                onClick={() => onSave("published")} 
                className="w-full"
                disabled={isSaving}
              >
                <Check className="w-4 h-4 mr-2" />
                {isSaving ? "Publishing..." : "Publish Assessment"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Card */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div>
              <strong>Title:</strong> {assessmentData.title || "Untitled"}
            </div>
            <div>
              <strong>Category:</strong> {assessmentData.category || "Not set"}
            </div>
            <div>
              <strong>Difficulty:</strong> {assessmentData.difficulty}
            </div>
            <div>
              <strong>Time Limit:</strong> {assessmentData.timeLimit} min
            </div>
            <div>
              <strong>Passing Score:</strong> {assessmentData.passingScore}%
            </div>
            <div>
              <strong>Scenarios:</strong> {(assessmentData.scenarios || []).length}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
