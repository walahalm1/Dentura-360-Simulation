"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HotspotModal } from "@/components/hotspot-modal"
import { Assessment } from "@/types/assessment"
import { Hotspot } from "@/types/scenario"
import { Trash2, Plus, Edit, Eye } from "lucide-react"

interface HotspotsManagementStepProps {
  data: Assessment
  onUpdate: (updates: Partial<Assessment>) => void
}

export function HotspotsManagementStep({ data, onUpdate }: HotspotsManagementStepProps) {
  const [hotspotModalOpen, setHotspotModalOpen] = useState(false)
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null)
  const [selectedScenarioTitle, setSelectedScenarioTitle] = useState<string>("")
  const [editingHotspot, setEditingHotspot] = useState<Hotspot | null>(null)
  const [showHotspotDetails, setShowHotspotDetails] = useState<string | null>(null)

  const openHotspotModal = (scenarioId: string, scenarioTitle: string, hotspot?: Hotspot) => {
    setSelectedScenarioId(scenarioId)
    setSelectedScenarioTitle(scenarioTitle)
    setEditingHotspot(hotspot || null)
    setHotspotModalOpen(true)
  }

  const addHotspot = (hotspot: Omit<Hotspot, "id">) => {
    if (!selectedScenarioId) return

    if (editingHotspot) {
      // Update existing hotspot
      const updatedScenarios = (data.scenarios || []).map((scenario) =>
        scenario.id === selectedScenarioId
          ? {
              ...scenario,
              hotspots: scenario.hotspots.map((h) =>
                h.id === editingHotspot.id ? { ...hotspot, id: editingHotspot.id } : h
              ),
            }
          : scenario
      )
      onUpdate({ scenarios: updatedScenarios })
    } else {
      // Add new hotspot
      const newHotspot: Hotspot = {
        ...hotspot,
        id: `hotspot_${Date.now()}`,
      }

      const updatedScenarios = (data.scenarios || []).map((scenario) =>
        scenario.id === selectedScenarioId
          ? { ...scenario, hotspots: [...scenario.hotspots, newHotspot] }
          : scenario
      )

      onUpdate({ scenarios: updatedScenarios })
    }
  }

  const removeHotspot = (scenarioId: string, hotspotId: string) => {
    const updatedScenarios = (data.scenarios || []).map((scenario) =>
      scenario.id === scenarioId
        ? { ...scenario, hotspots: scenario.hotspots.filter((h) => h.id !== hotspotId) }
        : scenario
    )

    onUpdate({ scenarios: updatedScenarios })
  }

  if ((data.scenarios || []).length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Manage Hotspots</CardTitle>
          <CardDescription>Add interactive hotspots to your scenarios</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              No scenarios available. Please add scenarios in the previous step first.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manage Hotspots</CardTitle>
          <CardDescription>Add interactive hotspots to your scenarios</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {(data.scenarios || []).map((scenario, index) => (
              <div key={scenario.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-medium flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">#{index + 1}</span>
                      {scenario.title}
                      <Badge variant="outline">{scenario.type}</Badge>
                    </h3>
                    {scenario.description && (
                      <p className="text-sm text-muted-foreground mt-1">{scenario.description}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openHotspotModal(scenario.id, scenario.title)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Hotspot
                  </Button>
                </div>

                {/* Hotspots List */}
                <div className="space-y-2">
                  {scenario.hotspots.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">
                      No hotspots added yet. Click "Add Hotspot" to get started.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Hotspots ({scenario.hotspots.length})</h4>
                      {scenario.hotspots.map((hotspot) => (
                        <div
                          key={hotspot.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">
                                {hotspot.type}
                              </Badge>
                              <span className="font-medium text-sm">{hotspot.title}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {hotspot.content}
                            </p>
                            {hotspot.choices && hotspot.choices.length > 0 && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {hotspot.choices.length} choice(s)
                              </p>
                            )}
                            {hotspot.type === "choice" && hotspot.choices && (
                              <div className="mt-2">
                                <p className="text-xs text-muted-foreground">Choices:</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {hotspot.choices.map((choice, choiceIndex) => (
                                    <Badge key={choiceIndex} variant={choice.correct ? "default" : "secondary"} className="text-xs">
                                      {choice.text}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              Position: Yaw {hotspot.position?.yaw || 0}°, Pitch {hotspot.position?.pitch || 0}°
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowHotspotDetails(showHotspotDetails === hotspot.id ? null : hotspot.id)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openHotspotModal(scenario.id, scenario.title, hotspot)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeHotspot(scenario.id, hotspot.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Hotspot Modal */}
      {selectedScenarioId && (
        <HotspotModal
          isOpen={hotspotModalOpen}
          onClose={() => {
            setHotspotModalOpen(false)
            setSelectedScenarioId(null)
            setSelectedScenarioTitle("")
            setEditingHotspot(null)
          }}
          onSave={addHotspot}
          scenarioId={selectedScenarioId}
          scenarioTitle={selectedScenarioTitle}
        />
      )}
    </div>
  )
}
