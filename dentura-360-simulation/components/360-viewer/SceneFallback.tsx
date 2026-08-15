"use client"

import { Hotspot } from "@/types/scenario"
import { HotspotMarker } from "./HotspotMarker"

interface SceneFallbackProps {
  mediaUrl: string
  title: string
  hotspots: Hotspot[]
  isItemFound: (hotspotId: string) => boolean
  onHotspotClick: (hotspot: Hotspot) => void
}

export function SceneFallback({
  mediaUrl,
  title,
  hotspots,
  isItemFound,
  onHotspotClick,
}: SceneFallbackProps) {
  return (
    <div className="w-full h-full relative bg-black flex items-center justify-center">
      <div className="text-center text-white p-8">
        <div className="mb-4">
          <div className="text-6xl mb-4">🔄</div>
          <h3 className="text-xl font-semibold mb-2">360° View Unavailable</h3>
          <p className="text-gray-300 mb-4">Displaying in standard view mode</p>
        </div>
        <img
          src={mediaUrl || "/placeholder.svg"}
          alt={title}
          className="max-w-full max-h-96 object-contain mx-auto"
        />
      </div>

      {hotspots.map((hotspot) => {
        const yaw = (hotspot as any).yaw ?? hotspot.position?.yaw ?? 0
        const pitch = (hotspot as any).pitch ?? hotspot.position?.pitch ?? 0
        
        return (
          <HotspotMarker
            key={hotspot.id}
            hotspot={hotspot}
            isFound={isItemFound(hotspot.id)}
            onClick={() => onHotspotClick(hotspot)}
            style={{
              left: `${50 + yaw / 4}%`,
              top: `${50 - pitch / 2}%`,
            }}
          />
        )
      })}
    </div>
  )
}
