"use client"

import { useState } from "react"
import { Scenario } from "@/types/scenario"
import { PhotoSphereViewer } from "./PhotoSphereViewer"
import { RegularScene } from "./RegularScene"
import { SceneFallback } from "./SceneFallback"

interface SceneRendererProps {
  scene: Scenario
  isItemFound: (hotspotId: string) => boolean
  onHotspotClick: (hotspot: any) => void
}

export function SceneRenderer({ scene, isItemFound, onHotspotClick }: SceneRendererProps) {
  const [viewerError, setViewerError] = useState(false)

  const handleViewerError = () => {
    setViewerError(true)
  }

  const handleViewerReady = () => {
    setViewerError(false)
  }

  if (scene.type === "360-image" || scene.type === "360-video") {
    if (viewerError) {
      return (
        <SceneFallback
          mediaUrl={scene.mediaUrl}
          title={scene.title}
          hotspots={scene.hotspots}
          isItemFound={isItemFound}
          onHotspotClick={onHotspotClick}
        />
      )
    }

    return (
      <PhotoSphereViewer
        mediaUrl={scene.mediaUrl}
        isVideo={scene.type === "360-video"}
        hotspots={scene.hotspots}
        isItemFound={isItemFound}
        onHotspotClick={onHotspotClick}
        onViewerReady={handleViewerReady}
        onViewerError={handleViewerError}
      />
    )
  }

  return (
    <RegularScene
      mediaUrl={scene.mediaUrl}
      title={scene.title}
      isVideo={scene.type === "regular-video"}
      hotspots={scene.hotspots}
      isItemFound={isItemFound}
      onHotspotClick={onHotspotClick}
    />
  )
}
