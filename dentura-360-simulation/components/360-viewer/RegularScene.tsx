"use client"

import { Hotspot } from "@/types/scenario"
import { HotspotMarker } from "./HotspotMarker"

interface RegularSceneProps {
  mediaUrl: string
  title: string
  isVideo: boolean
  hotspots: Hotspot[]
  isItemFound: (hotspotId: string) => boolean
  onHotspotClick: (hotspot: Hotspot) => void
}

export function RegularScene({
  mediaUrl,
  title,
  isVideo,
  hotspots,
  isItemFound,
  onHotspotClick,
}: RegularSceneProps) {
  return (
    <div className="w-full h-full relative bg-black flex items-center justify-center">
      {isVideo ? (
        <video 
          src={mediaUrl} 
          controls 
          className="max-w-full max-h-full object-contain" 
          autoPlay 
          muted 
        />
      ) : (
        <img
          src={mediaUrl || "/placeholder.svg"}
          alt={title}
          className="max-w-full max-h-full object-contain"
        />
      )}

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
