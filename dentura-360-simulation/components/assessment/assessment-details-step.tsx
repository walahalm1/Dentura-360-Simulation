import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { Assessment } from "@/types/assessment"

interface AssessmentDetailsStepProps {
  data: Assessment
  onUpdate: (updates: Partial<Assessment>) => void
}

export function AssessmentDetailsStep({ data, onUpdate }: AssessmentDetailsStepProps) {
  const [newTag, setNewTag] = useState("")

  const addTag = () => {
    if (newTag.trim() && !(data.tags || []).includes(newTag.trim())) {
      onUpdate({ tags: [...(data.tags || []), newTag.trim()] })
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    onUpdate({ tags: (data.tags || []).filter(tag => tag !== tagToRemove) })
  }

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Set up the basic information for your assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Assessment Title *</Label>
            <Input
              id="title"
              value={data.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Enter assessment title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={data.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Describe what this assessment covers"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Input
                id="category"
                value={data.category}
                onChange={(e) => onUpdate({ category: e.target.value })}
                placeholder="e.g., Clinical Skills"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select
                value={data.difficulty}
                onValueChange={(value: "easy" | "medium" | "hard") => onUpdate({ difficulty: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Assessment Type</Label>
            <Select
              value={data.type}
              onValueChange={(value: "simulation" | "mixed") => onUpdate({ type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simulation">Simulation</SelectItem>
                <SelectItem value="mixed">Mixed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Assessment Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Settings</CardTitle>
          <CardDescription>Configure assessment parameters and behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeLimit">Time Limit (min)</Label>
              <Input
                id="timeLimit"
                type="number"
                value={data.timeLimit || ""}
                onChange={(e) => onUpdate({ timeLimit: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxAttempts">Max Attempts</Label>
              <Input
                id="maxAttempts"
                type="number"
                min="1"
                max="10"
                value={data.maxAttempts}
                onChange={(e) => onUpdate({ maxAttempts: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passingScore">Passing Score (%)</Label>
              <Input
                id="passingScore"
                type="number"
                min="0"
                max="100"
                value={data.passingScore}
                onChange={(e) => onUpdate({ passingScore: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Show Results</Label>
              <RadioGroup
                value={data.showResults}
                onValueChange={(value: "after_completion" | "immediately") => onUpdate({ showResults: value })}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="after_completion" id="after_completion" />
                  <Label htmlFor="after_completion">After completion</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="immediately" id="immediately" />
                  <Label htmlFor="immediately">Immediately</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="allowReview"
                checked={data.allowReview}
                onCheckedChange={(checked) => onUpdate({ allowReview: !!checked })}
              />
              <Label htmlFor="allowReview">Allow students to review their answers</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Adaptive Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Adaptive Settings</CardTitle>
          <CardDescription>Configure adaptive learning features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="adaptiveEnabled"
              checked={data.adaptiveEnabled}
              onCheckedChange={(checked) => onUpdate({ adaptiveEnabled: !!checked })}
            />
            <Label htmlFor="adaptiveEnabled">Enable adaptive learning</Label>
          </div>

          {data.adaptiveEnabled && (
            <div className="space-y-3 pl-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="difficultyAdjustment"
                  checked={data.adaptiveDifficultyAdjustment}
                  onCheckedChange={(checked) => onUpdate({ adaptiveDifficultyAdjustment: !!checked })}
                />
                <Label htmlFor="difficultyAdjustment">Automatic difficulty adjustment</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="personalizedFeedback"
                  checked={data.adaptivePersonalizedFeedback}
                  onCheckedChange={(checked) => onUpdate({ adaptivePersonalizedFeedback: !!checked })}
                />
                <Label htmlFor="personalizedFeedback">Personalized feedback</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adaptiveSequencing"
                  checked={data.adaptiveSequencing}
                  onCheckedChange={(checked) => onUpdate({ adaptiveSequencing: !!checked })}
                />
                <Label htmlFor="adaptiveSequencing">Adaptive content sequencing</Label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Schedule</CardTitle>
          <CardDescription>Set availability and due dates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="availableFrom">Available From</Label>
              <Input
                id="availableFrom"
                type="datetime-local"
                value={
                  data.availableFrom
                    ? (() => {
                        // Convert datetime string to "YYYY-MM-DDTHH:MM" in local time
                        const dt = new Date(data.availableFrom);
                        const pad = (n: number) => n.toString().padStart(2, "0");
                        // Get local date-time parts
                        const year = dt.getFullYear();
                        const month = pad(dt.getMonth() + 1);
                        const day = pad(dt.getDate());
                        const hours = pad(dt.getHours());
                        const minutes = pad(dt.getMinutes());
                        return `${year}-${month}-${day}T${hours}:${minutes}`;
                      })()
                    : ""
                }
                onChange={(e) => {
                  // e.target.value is local time string "YYYY-MM-DDTHH:MM"
                  // Save as ISO 8601 in UTC (preserving local time values)
                  const val = e.target.value;
                  let out = "";
                  if (val) {
                    // So the stored value is the local datetime as ISO string
                    // This ensures the picker shows user-chosen time always
                    // when editing
                    out = val;
                  }
                  onUpdate({ availableFrom: out });
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={
                  data.dueDate
                    ? (() => {
                        const dt = new Date(data.dueDate);
                        const pad = (n: number) => n.toString().padStart(2, "0");
                        const year = dt.getFullYear();
                        const month = pad(dt.getMonth() + 1);
                        const day = pad(dt.getDate());
                        const hours = pad(dt.getHours());
                        const minutes = pad(dt.getMinutes());
                        return `${year}-${month}-${day}T${hours}:${minutes}`;
                      })()
                    : ""
                }
                onChange={(e) => {
                  const val = e.target.value;
                  let out = "";
                  if (val) {
                    out = val;
                  }
                  onUpdate({ dueDate: out });
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags */}
      <Card>
        <CardHeader>
          <CardTitle>Tags</CardTitle>
          <CardDescription>Add tags to categorize your assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Enter a tag"
              onKeyPress={(e) => e.key === 'Enter' && addTag()}
            />
            <Button onClick={addTag} disabled={!newTag.trim()}>
              Add Tag
            </Button>
          </div>

          {(data.tags || []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(data.tags || []).map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {tag}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => removeTag(tag)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
