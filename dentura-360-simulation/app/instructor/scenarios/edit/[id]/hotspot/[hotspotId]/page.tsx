"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Target, Trash2, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import type { Hotspot, Scenario } from "@/types/scenario"
import { apiClient } from "@/lib/api-client"
import { toast } from "@/hooks/use-toast"
import { PositionPicker } from "@/components/position-picker"
import Image from "next/image"

export default function HotspotPage() {
  const router = useRouter()
  const params = useParams()
  const scenarioId = params.id as string
  const hotspotId = params.hotspotId as string

  const { user } = useSelector((state: RootState) => state.auth)
  const [scenario, setScenario] = useState<Scenario | null>(null)
  const [hotspot, setHotspot] = useState<Hotspot | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showPositionPicker, setShowPositionPicker] = useState(false)

  const [newChoice, setNewChoice] = useState({ text: "", correct: false })

  // Fetch scenario and hotspot data
  useEffect(() => {
    const fetchData = async () => {
      if (!scenarioId) return
      
      setIsLoading(true)
      setError(null)
      
      try {
        // Fetch scenario data
        const scenarioData = await apiClient.scenarios.getScenarioById(scenarioId) as Scenario
        setScenario(scenarioData)

        // If hotspotId exists, fetch hotspot data
        if (hotspotId && hotspotId !== 'new') {
          const hotspots = await apiClient.scenarios.getScenarioWithHotspots(scenarioId) as Hotspot[]
          const foundHotspot = hotspots.find(h => h.id === hotspotId)
          if (foundHotspot) {
            setHotspot(foundHotspot)
          } else {
            setError('Hotspot not found')
            return
          }
        } else {
          // Create new hotspot with default values
          setHotspot({
            id: '',
            position: { yaw: 0, pitch: 0 },
            type: "info",
            title: "",
            content: "",
            points: 10,
            pictureUrl: "",
          })
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Failed to load data. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [scenarioId, hotspotId])

  const handleSave = async () => {
    if (!hotspot || !scenario) return
    if (!hotspot.title || !hotspot.content) {
      toast({
        title: "Error",
        description: "Title and content are required",
        variant: "destructive"
      })
      return
    }

    setIsSaving(true)
    
    try {
      if (hotspotId === 'new' || !hotspot.id) {
        // Create new hotspot
        const response = await fetch(`/api/scenarios/${scenarioId}/hotspots`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...hotspot,
            scenarioId
          })
        })
        
        if (!response.ok) {
          throw new Error('Failed to create hotspot')
        }
        
        const newHotspot = await response.json()
        
        toast({
          title: "Success",
          description: "Hotspot created successfully"
        })
        
        // Navigate back to scenario edit page
        router.push(`/instructor/scenarios/edit/${scenarioId}`)
      } else {
        // Update existing hotspot
        const response = await fetch(`/api/scenarios/${scenarioId}/hotspots/${hotspot.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            position: hotspot.position,
            type: hotspot.type,
            title: hotspot.title,
            content: hotspot.content,
            points: hotspot.points,
            choices: hotspot.choices,
            pictureUrl: hotspot.pictureUrl,
          })
        })
        
        if (!response.ok) {
          throw new Error('Failed to update hotspot')
        }
        
        toast({
          title: "Success",
          description: "Hotspot updated successfully"
        })
        
        // Navigate back to scenario edit page
        router.push(`/instructor/scenarios/edit/${scenarioId}`)
      }
    } catch (error) {
      console.error("Failed to save hotspot:", error)
      toast({
        title: "Error",
        description: "Failed to save hotspot",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    router.push(`/instructor/scenarios/edit/${scenarioId}`)
  }

  const addChoice = () => {
    if (newChoice.text.trim() && hotspot) {
      const choice = {
        id: `choice_${Date.now()}`,
        text: newChoice.text,
        correct: newChoice.correct,
      }
      setHotspot({
        ...hotspot,
        choices: [...(hotspot.choices || []), choice],
      })
      setNewChoice({ text: "", correct: false })
    }
  }

  const removeChoice = (index: number) => {
    if (hotspot) {
      setHotspot({
        ...hotspot,
        choices: hotspot.choices?.filter((_, i) => i !== index) || [],
      })
    }
  }

  const handlePositionSelect = (position: { yaw: number; pitch: number }) => {
    if (hotspot) {
      setHotspot({
        ...hotspot,
        position: { yaw: position.yaw, pitch: position.pitch }
      })
      setShowPositionPicker(false)
    }
  }

  const getHotspotTypeDescription = (type: string) => {
    switch (type) {
      case "info":
        return "Display information or educational content"
      case "interaction":
        return "Interactive element for user engagement"
      case "choice":
        return "Multiple choice question for assessment"
      default:
        return ""
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading hotspot...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={handleCancel}>
            Back to Scenario
          </Button>
        </div>
      </div>
    )
  }

  if (!scenario || !hotspot) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Data Not Found</h2>
          <p className="text-gray-600 mb-4">The requested data could not be found.</p>
          <Button onClick={handleCancel}>
            Back to Scenario
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" onClick={handleCancel} className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Scenario
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {hotspotId === 'new' ? 'Add Hotspot' : 'Edit Hotspot'}
                </h1>
                <p className="text-sm text-gray-500">
                  {scenario.title}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={!hotspot.title || !hotspot.content || isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  hotspotId === 'new' ? 'Create Hotspot' : 'Update Hotspot'
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>
              {hotspotId === 'new' ? 'Add Hotspot to Scenario' : 'Edit Hotspot'}
            </CardTitle>
            <CardDescription>
              {hotspotId === 'new' 
                ? 'Create interactive elements within your 360° scenario'
                : 'Update the hotspot properties'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Hotspot Type */}
            <div className="space-y-2">
              <Label htmlFor="hotspot-type">Hotspot Type *</Label>
              <Select
                value={hotspot.type}
                onValueChange={(value: "info" | "interaction" | "choice") =>
                  setHotspot({ 
                    ...hotspot, 
                    type: value, 
                    choices: value === "choice" ? (hotspot.choices || []) : undefined 
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">Information</SelectItem>
                  <SelectItem value="interaction">Interaction</SelectItem>
                  <SelectItem value="choice">Question</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">{getHotspotTypeDescription(hotspot.type)}</p>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="hotspot-title">Title *</Label>
              <Input
                id="hotspot-title"
                value={hotspot.title}
                onChange={(e) => setHotspot({ ...hotspot, title: e.target.value })}
                placeholder="Enter hotspot title"
              />
            </div>

            {/* Position */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Position</Label>
                {scenario.mediaUrl && scenario.type && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPositionPicker(true)}
                    className="flex items-center gap-2"
                  >
                    <Target className="h-4 w-4" />
                    Pick Position
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="yaw">Yaw Position (degrees)</Label>
                  <Input
                    id="yaw"
                    type="number"
                    value={hotspot.position?.yaw || 0}
                    onChange={(e) =>
                      setHotspot({
                        ...hotspot,
                        position: { 
                          yaw: Number(e.target.value), 
                          pitch: hotspot.position?.pitch || 0 
                        },
                      })
                    }
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pitch">Pitch Position (degrees)</Label>
                  <Input
                    id="pitch"
                    type="number"
                    value={hotspot.position?.pitch || 0}
                    onChange={(e) =>
                      setHotspot({
                        ...hotspot,
                        position: { 
                          yaw: hotspot.position?.yaw || 0,
                          pitch: Number(e.target.value) 
                        },
                      })
                    }
                    placeholder="0"
                  />
                </div>
              </div>
              {hotspot.position && (
                <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  Current position: {Number(hotspot.position.yaw).toFixed(1)}°, {Number(hotspot.position.pitch).toFixed(1)}°
                </div>
              )}
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="hotspot-content">Content *</Label>
              <Textarea
                id="hotspot-content"
                value={hotspot.content}
                onChange={(e) => setHotspot({ ...hotspot, content: e.target.value })}
                placeholder="Enter hotspot content or question"
                rows={3}
              />
            </div>

            {/* Picture URL */}
            <div className="space-y-2">
              <Label htmlFor="picture-url">Picture URL</Label>
              <Input
                id="picture-url"
                value={hotspot.pictureUrl || ""}
                onChange={(e) => setHotspot({ ...hotspot, pictureUrl: e.target.value })}
                placeholder="Enter picture URL"
              />
              {hotspot.pictureUrl && (
                <div className="mt-2 relative w-full h-48">
                  <Image
                    src={hotspot.pictureUrl}
                    alt="Hotspot picture"
                    fill
                    className="object-contain rounded-md"
                  />
                </div>
              )}
            </div>

            {/* Points (for choice type) */}
            {hotspot.type === "choice" && (
              <div className="space-y-2">
                <Label htmlFor="hotspot-points">Points</Label>
                <Input
                  id="hotspot-points"
                  type="number"
                  min="1"
                  max="100"
                  value={hotspot.points || 10}
                  onChange={(e) => setHotspot({ ...hotspot, points: Number(e.target.value) || 10 })}
                  placeholder="10"
                />
              </div>
            )}

            {/* Choices (for choice type) */}
            {hotspot.type === "choice" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Answer Choices</CardTitle>
                  <CardDescription>Add multiple choice options for this question</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Existing choices */}
                  {hotspot.choices && hotspot.choices.length > 0 && (
                    <div className="space-y-2">
                      {hotspot.choices.map((choice, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 border rounded">
                          <Badge variant={choice.correct ? "default" : "secondary"}>
                            {choice.correct ? "Correct" : "Incorrect"}
                          </Badge>
                          <span className="flex-1">{choice.text}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeChoice(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add new choice */}
                  <div className="space-y-2">
                    <Label>Add New Choice</Label>
                    <div className="flex gap-2">
                      <Input
                        value={newChoice.text}
                        onChange={(e) => setNewChoice({ ...newChoice, text: e.target.value })}
                        placeholder="Enter choice text"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewChoice({ ...newChoice, correct: !newChoice.correct })}
                      >
                        {newChoice.correct ? "Correct" : "Incorrect"}
                      </Button>
                      <Button onClick={addChoice} size="sm">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Position Picker Modal */}
        {scenario.mediaUrl && scenario.type && (
          <PositionPicker
            isOpen={showPositionPicker}
            onClose={() => setShowPositionPicker(false)}
            onPositionSelect={handlePositionSelect}
            mediaUrl={scenario.mediaUrl}
            mediaType={scenario.type}
            currentPosition={hotspot.position}
          />
        )}
      </main>
    </div>
  )
}
