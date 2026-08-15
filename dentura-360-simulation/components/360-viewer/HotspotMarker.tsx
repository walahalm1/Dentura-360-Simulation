"use client"

import { Hotspot } from "@/types/scenario"

interface HotspotMarkerProps {
  hotspot: Hotspot
  isFound: boolean
  onClick: () => void
  className?: string
  style?: React.CSSProperties
}

export function HotspotMarker({ 
  hotspot, 
  isFound, 
  onClick, 
  className = "", 
  style 
}: HotspotMarkerProps) {
  const getHotspotIcon = (type: string) => {
    switch (type) {
      case "info":
        return "?"
      case "interaction":
        return "⚡"
      case "choice":
        return "📋"
      case "video":
        return "▶"
      default:
        return "●"
    }
  }

  return (
    <button
      className={`hotspot-marker ${isFound ? "found" : ""} ${className}`}
      style={style}
      onClick={onClick}
    >
      <div className="hotspot-pulse"></div>
      <div className="hotspot-icon">{getHotspotIcon(hotspot.type)}</div>
    </button>
  )
}
