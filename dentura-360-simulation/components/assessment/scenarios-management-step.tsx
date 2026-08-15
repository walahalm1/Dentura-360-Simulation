"use client"

import { useEffect, useState, useRef } from "react"
import { useSelector } from "react-redux"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { X, Plus, Search, UploadCloud } from "lucide-react"
import { Assessment } from "@/types/assessment"
import { Scenario } from "@/types/scenario"
import { RootState } from "@/store/store"
import apiClient from "@/lib/api-client"

interface ScenariosManagementStepProps {
  data: Assessment
  onUpdate: (updates: Partial<Assessment>) => void
}

export function ScenariosManagementStep({ data, onUpdate }: ScenariosManagementStepProps) {
  const assessmentScenarios = data.scenarios ?? []
  const [allScenarios, setAllScenarios] = useState<Scenario[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [showExistingScenarios, setShowExistingScenarios] = useState(false)
  
  const [newScenario, setNewScenario] = useState<{
    title: string
    description: string
    category: string
    difficulty: "easy" | "medium" | "hard"
    type: "360-image" | "360-video" | "regular-image" | "regular-video"
    estimatedDuration: number
    totalPoints: number
    tags: string[]
    isPublished: boolean
    mediaUrl: string
  }>({
    title: "",
    description: "",
    category: "",
    difficulty: "medium",
    type: "360-image",
    estimatedDuration: 5,
    totalPoints: 10,
    tags: [],
    isPublished: false,
    mediaUrl: "",
  })

  const [newTag, setNewTag] = useState("")
  const [mediaFileName, setMediaFileName] = useState<string>("")
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null)
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null)
  const lastPreviewUrlRef = useRef<string | null>(null)

  const isVideoType = (t?: Scenario["type"]) => t === "360-video" || t === "regular-video"
  const fileAcceptForType = (t: Scenario["type"]) => {
    switch (t) {
      case "360-image":
      case "regular-image":
        return "image/*"
      case "360-video":
      case "regular-video":
        return "video/*"
      default:
        return ""
    }
  }

  const uploadMediaIfNeeded = async (): Promise<string | null> => {
    if (!mediaFile) return null
    try {
      const form = new FormData()
      form.append("file", mediaFile)
      const res = await fetch("/api/upload", { method: "POST", body: form })
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
      const json = (await res.json()) as { url?: string }
      return json?.url ?? null
    } catch (err) {
      console.error("Media upload failed:", err)
      return null
    }
  }

  const addTag = () => {
    if (newTag.trim() && !newScenario.tags.includes(newTag.trim())) {
      setNewScenario({ ...newScenario, tags: [...newScenario.tags, newTag.trim()] })
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setNewScenario({ ...newScenario, tags: newScenario.tags.filter(tag => tag !== tagToRemove) })
  }

  const addScenario = async () => {
    if (newScenario.title && (newScenario.mediaUrl || mediaFile)) {
      let finalMediaUrl = newScenario.mediaUrl
      const uploadedUrl = await uploadMediaIfNeeded()
      if (uploadedUrl) finalMediaUrl = uploadedUrl

      const scenario = {
        id: crypto.randomUUID(),
        ...newScenario,
        mediaUrl: finalMediaUrl,
        order: assessmentScenarios.length + 1,
        hotspots: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: "instructor1",
      }

      onUpdate({ scenarios: [...assessmentScenarios, scenario] })
      setNewScenario({ 
        title: "", 
        description: "", 
        category: "",
        difficulty: "medium",
        type: "360-image", 
        estimatedDuration: 5,
        totalPoints: 10,
        tags: [],
        isPublished: false,
        mediaUrl: "" 
      })
      setMediaFileName("")
      setMediaFile(null)
      if (lastPreviewUrlRef.current) {
        URL.revokeObjectURL(lastPreviewUrlRef.current)
        lastPreviewUrlRef.current = null
      }
      setMediaPreviewUrl(null)
      if (mediaFileInputRef.current) {
        mediaFileInputRef.current.value = ""
      }
    }
  }

  const removeScenario = (id: string) => {
    onUpdate({
      scenarios: assessmentScenarios.filter((s: Scenario) => s.id !== id),
    })
  }

  // Get scenarios that are not already in this assessment
  const availableScenarios = allScenarios.filter(scenario => 
    !assessmentScenarios.some(assessmentScenario => assessmentScenario.id === scenario.id)
  )

  // Filter available scenarios based on search term
  const filteredAvailableScenarios = availableScenarios.filter(scenario =>
    scenario.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scenario.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scenario.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const addExistingScenario = (scenario: Scenario) => {
    // Create a copy of the scenario with updated order
    const scenarioToAdd = {
      ...scenario,
      order: assessmentScenarios.length + 1,
    }
    
    onUpdate({ scenarios: [...assessmentScenarios, scenarioToAdd] })
  }
  useEffect(() => {
    const fetchScenarios = async () => {
      
      try {
        const data = await apiClient.scenarios.getScenarios({includeHotspots: true})
        // console.log(data)
        setAllScenarios(data as Scenario[]);
      } catch (err) {
        console.error('Error fetching scenarios:', err);
      } finally {
      }
    };
    
    fetchScenarios();
  }, []);

  // Handle media file selection
  const handleSelectMediaFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0]
      setMediaFileName(file.name)
      setMediaFile(file)

      if (lastPreviewUrlRef.current) {
        URL.revokeObjectURL(lastPreviewUrlRef.current)
        lastPreviewUrlRef.current = null
      }
      const blobUrl = URL.createObjectURL(file)
      lastPreviewUrlRef.current = blobUrl
      setMediaPreviewUrl(blobUrl)
      setNewScenario({ ...newScenario, mediaUrl: blobUrl })
    } else {
      setMediaFileName("")
      setMediaFile(null)
      if (lastPreviewUrlRef.current) {
        URL.revokeObjectURL(lastPreviewUrlRef.current)
        lastPreviewUrlRef.current = null
      }
      setMediaPreviewUrl(null)
      setNewScenario({ ...newScenario, mediaUrl: "" })
    }
  }

  return (
    <div className="space-y-6">
      {/* Add New Scenario */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Scenario</CardTitle>
          <CardDescription>Create a new scene for your assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Basic Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scenario-title">Scenario Title *</Label>
              <Input
                id="scenario-title"
                value={newScenario.title}
                onChange={(e) => setNewScenario({ ...newScenario, title: e.target.value })}
                placeholder="Enter scenario title"
              />
            </div>

              <div className="space-y-2">
                <Label htmlFor="scenario-category">Category</Label>
                <Input
                  id="scenario-category"
                  value={newScenario.category}
                  onChange={(e) => setNewScenario({ ...newScenario, category: e.target.value })}
                  placeholder="e.g., Clinical Skills"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scenario-description">Description</Label>
              <Textarea
                id="scenario-description"
                value={newScenario.description}
                onChange={(e) => setNewScenario({ ...newScenario, description: e.target.value })}
                placeholder="Describe this scenario"
                rows={2}
              />
            </div>
          </div>

          {/* Media Settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Media Settings</h4>
            <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scenario-type">Scene Type</Label>
              <Select
                value={newScenario.type}
                  onValueChange={(value: string) => 
                    setNewScenario({ ...newScenario, type: value as any })
                  }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="360-image">360° Image</SelectItem>
                  <SelectItem value="360-video">360° Video</SelectItem>
                  <SelectItem value="regular-image">Regular Image</SelectItem>
                  <SelectItem value="regular-video">Regular Video</SelectItem>
                </SelectContent>
              </Select>
          </div>

          <div className="space-y-2">
                <Label htmlFor="scenario-difficulty">Difficulty</Label>
                <Select
                  value={newScenario.difficulty}
                  onValueChange={(value: string) => 
                    setNewScenario({ ...newScenario, difficulty: value as any })
                  }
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
            <Label htmlFor="media-url">Media File *</Label>
            <div className="flex items-center gap-3">
              <input
                id="media-url"
                name="media-url"
                ref={mediaFileInputRef}
                type="file"
                accept={fileAcceptForType(newScenario.type)}
                style={{ display: "none" }}
                onChange={handleSelectMediaFile}
                data-testid="scenario-file-upload"
              />
              <Button
                type="button"
                variant="outline"
                className=""
                onClick={() => mediaFileInputRef.current && mediaFileInputRef.current.click()}
                aria-label="Select media file"
              >
                <UploadCloud className="mr-2 w-4 h-4" />
                {mediaFileName ? "Change File" : "Select File"}
              </Button>
              {mediaFileName && (
                <span className="text-sm text-foreground">{mediaFileName}</span>
              )}
            </div>
            {!mediaFileName && (
              <span className="text-xs text-destructive">No file selected</span>
            )}
            {(mediaPreviewUrl || newScenario.mediaUrl) && (
              <div className="mt-3 w-48 h-28 rounded-lg overflow-hidden border bg-black/5 flex items-center justify-center">
                {isVideoType(newScenario.type) ? (
                  <video
                    src={mediaPreviewUrl || newScenario.mediaUrl}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={mediaPreviewUrl || newScenario.mediaUrl}
                    alt="Scenario media preview"
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                )}
              </div>
            )}
          </div>
          </div>

          {/* Assessment Settings */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Assessment Settings</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="estimated-duration">Estimated Duration (min)</Label>
                <Input
                  id="estimated-duration"
                  type="number"
                  min="1"
                  value={newScenario.estimatedDuration}
                  onChange={(e) => setNewScenario({ ...newScenario, estimatedDuration: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total-points">Total Points</Label>
                <Input
                  id="total-points"
                  type="number"
                  min="1"
                  value={newScenario.totalPoints}
                  onChange={(e) => setNewScenario({ ...newScenario, totalPoints: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is-published"
                checked={newScenario.isPublished}
                onCheckedChange={(checked) => setNewScenario({ ...newScenario, isPublished: !!checked })}
              />
              <Label htmlFor="is-published">Publish this scenario</Label>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Tags</h4>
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

            {newScenario.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {newScenario.tags.map((tag, index) => (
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
          </div>

          <Button onClick={addScenario} className="w-full" disabled={!newScenario.title || !newScenario.mediaUrl}>
            Add Scenario
          </Button>
        </CardContent>
      </Card>

      {/* Use Existing Scenarios */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Use Existing Scenarios</CardTitle>
              <CardDescription>
                Add scenarios that have already been created ({availableScenarios.length} available)
              </CardDescription>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowExistingScenarios(!showExistingScenarios)}
            >
              {showExistingScenarios ? "Hide" : "Show"} Existing Scenarios
            </Button>
          </div>
        </CardHeader>
        
        {showExistingScenarios && (
          <CardContent className="space-y-4">
            {/* Search Filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search existing scenarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {filteredAvailableScenarios.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchTerm ? "No scenarios found matching your search." : "No available scenarios to add."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAvailableScenarios.map((scenario) => (
                  <div key={scenario.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{scenario.title}</h4>
                        <Badge variant="outline">{scenario.type}</Badge>
                        <Badge variant={scenario.difficulty === 'easy' ? 'default' : scenario.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                          {scenario.difficulty}
                        </Badge>
                        {scenario.isPublished && (
                          <Badge variant="outline" className="text-green-600">Published</Badge>
                        )}
                      </div>
                      
                      {scenario.description && (
                        <p className="text-sm text-muted-foreground mb-2">{scenario.description}</p>
                      )}
                      
                      <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                        <div>
                          <p><strong>Category:</strong> {scenario.category || 'Not specified'}</p>
                          <p><strong>Duration:</strong> {scenario.estimatedDuration} min</p>
                          <p><strong>Points:</strong> {scenario.totalPoints}</p>
                        </div>
                        <div>
                          <p><strong>Media:</strong> {scenario.mediaUrl}</p>
                          <p><strong>Hotspots:</strong> {scenario.hotspots?.length || 0}</p>
                          <p><strong>Tags:</strong> {scenario.tags?.length || 0}</p>
                        </div>
                      </div>

                      {scenario.tags && scenario.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {scenario.tags.map((tag: string, tagIndex: number) => (
                            <Badge key={tagIndex} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => addExistingScenario(scenario)}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add to Assessment
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Existing Scenarios */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Scenarios ({assessmentScenarios.length})</CardTitle>
          <CardDescription>Manage the scenarios in your assessment</CardDescription>
        </CardHeader>
        <CardContent>
          {assessmentScenarios.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No scenarios added yet. Add your first scenario above.
            </p>
          ) : (
            <div className="space-y-4">
              {assessmentScenarios.map((scenario: Scenario, index: number) => (
                <div key={scenario.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                      <h4 className="font-medium">{scenario.title}</h4>
                      <Badge variant="outline">{scenario.type}</Badge>
                      <Badge variant={scenario.difficulty === 'easy' ? 'default' : scenario.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                        {scenario.difficulty}
                      </Badge>
                      {scenario.isPublished && (
                        <Badge variant="outline" className="text-green-600">Published</Badge>
                      )}
                    </div>
                    
                    {scenario.description && (
                      <p className="text-sm text-muted-foreground mb-2">{scenario.description}</p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                      <div>
                        <p><strong>Category:</strong> {scenario.category || 'Not specified'}</p>
                        <p><strong>Duration:</strong> {scenario.estimatedDuration} min</p>
                        <p><strong>Points:</strong> {scenario.totalPoints}</p>
                      </div>
                      <div>
                        <p><strong>Media:</strong> {scenario.mediaUrl}</p>
                        <p><strong>Hotspots:</strong> {scenario.hotspots?.length || 0}</p>
                        <p><strong>Tags:</strong> {scenario.tags?.length || 0}</p>
                      </div>
                    </div>

                    {scenario.tags && scenario.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {scenario.tags.map((tag: string, tagIndex: number) => (
                          <Badge key={tagIndex} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => removeScenario(scenario.id)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
