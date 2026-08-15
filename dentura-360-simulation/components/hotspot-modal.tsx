"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Trash2, Target } from "lucide-react"
import type { Hotspot } from "@/types/scenario"
import Image from "next/image"
import { PositionPicker } from "./position-picker"

interface HotspotModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (hotspot: Omit<Hotspot, "id">) => void
  scenarioId: string
  scenarioTitle: string
  mode?: "add" | "edit"
  hotspotData?: Omit<Hotspot, "id"> | null
  scenarioMediaUrl?: string
  scenarioMediaType?: "360-image" | "360-video" | "regular-image" | "regular-video"
}

export function HotspotModal({
  isOpen,
  onClose,
  onSave,
  scenarioId,
  scenarioTitle,
  mode = "add",
  hotspotData = null,
  scenarioMediaUrl,
  scenarioMediaType,
}: HotspotModalProps) {
  const [hotspot, setHotspot] = useState<Omit<Hotspot, "id">>(
    hotspotData
      ? { ...hotspotData }
      : {
          position: { yaw: 0, pitch: 0 },
          type: "info",
          title: "",
          content: "",
          points: 10,
          pictureUrl: "",
        }
  )

  const [newChoice, setNewChoice] = useState({ text: "", correct: false })
  const [showPositionPicker, setShowPositionPicker] = useState(false)

  // Update hotspot state when hotspotData changes (for edit mode)
  useEffect(() => {
    if (isOpen) {
      console.log("HotspotModal useEffect:", { mode, hotspotData, isOpen })
      if (hotspotData && mode === "edit") {
        console.log("Setting hotspot data for edit:", hotspotData)
        console.log("PictureUrl from hotspotData:", hotspotData.pictureUrl)
        setHotspot({ 
          ...hotspotData,
          choices: hotspotData.choices || [],
          pictureUrl: hotspotData.pictureUrl || "" // Ensure pictureUrl is initialized
        })
      } else if (mode === "add") {
        console.log("Setting default data for add")
        setHotspot({
          position: { yaw: 0, pitch: 0 },
          type: "info",
          title: "",
          content: "",
          points: 10,
          pictureUrl: "", // Initialize with empty string
        })
      }
    }
  }, [isOpen, hotspotData, mode])

  const handleSave = () => {
    if (!hotspot.title) {
      return
    }

    onSave(hotspot)
    setHotspot({
      position: { yaw: 0, pitch: 0 },
      type: "info",
      title: "",
      content: "",
      points: 10,
      pictureUrl: "",
    })
    onClose()
  }

  const addChoice = () => {
    if (newChoice.text.trim()) {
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
    setHotspot({
      ...hotspot,
      choices: hotspot.choices?.filter((_, i) => i !== index) || [],
    })
  }

  const handlePositionSelect = (position: { yaw: number; pitch: number }) => {
    setHotspot({
      ...hotspot,
      position: { yaw: position.yaw, pitch: position.pitch }
    })
    // setShowPositionPicker(false)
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Edit Hotspot" : `Add Hotspot to "${scenarioTitle}"`}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit" 
              ? "Update the hotspot properties" 
              : "Create interactive elements within your 360° scenario"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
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

          {/* Position */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Position</Label>
              {scenarioMediaUrl && scenarioMediaType && (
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
              value={hotspot.pictureUrl || ""} // Ensure value is never undefined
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

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!hotspot.title}>
              {mode === "edit" ? "Update Hotspot" : "Add Hotspot"}
            </Button>
          </div>
        </div>

        {/* Position Picker Modal */}
        {scenarioMediaUrl && scenarioMediaType && (
          <PositionPicker
            isOpen={showPositionPicker}
            onClose={() => setShowPositionPicker(false)}
            onPositionSelect={handlePositionSelect}
            mediaUrl={scenarioMediaUrl}
            mediaType={scenarioMediaType}
            currentPosition={hotspot.position}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
