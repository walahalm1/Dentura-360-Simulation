"use client"

import { useEffect, useRef, useState } from "react"
import { Viewer } from "@photo-sphere-viewer/core"
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin"
import { VideoPlugin } from "@photo-sphere-viewer/video-plugin"
import { EquirectangularVideoAdapter } from "@photo-sphere-viewer/equirectangular-video-adapter"
import { Hotspot } from "@/types/scenario"
import "@photo-sphere-viewer/core/index.css"
import "@photo-sphere-viewer/markers-plugin/index.css"
import "@photo-sphere-viewer/video-plugin/index.css"
import { GyroscopePlugin } from "@photo-sphere-viewer/gyroscope-plugin"
import { StereoPlugin } from "@photo-sphere-viewer/stereo-plugin"

interface PhotoSphereViewerProps {
  mediaUrl: string
  isVideo: boolean
  hotspots: Hotspot[]
  isItemFound: (hotspotId: string) => boolean
  onHotspotClick: (hotspot: Hotspot) => void
  onViewerReady?: () => void
  onViewerError?: () => void
}

export function PhotoSphereViewer({
  mediaUrl,
  isVideo,
  hotspots,
  isItemFound,
  onHotspotClick,
  onViewerReady,
  onViewerError,
}: PhotoSphereViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const viewerInstanceRef = useRef<Viewer | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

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

  useEffect(() => {
    if (!viewerRef.current) return

    const cleanupViewer = () => {
      if (viewerInstanceRef.current) {
        try {
          viewerInstanceRef.current.destroy()
        } catch (error) {
          console.warn("Error destroying viewer:", error)
        } finally {
          viewerInstanceRef.current = null
        }
      }
    }

    cleanupViewer()
    setHasError(false)
    setIsLoading(true)

    const initializeViewer = async () => {
      try {
        console.log("PhotoSphereViewer hotspots:", hotspots)
        console.log("PhotoSphereViewer hotspots with pictureUrl:", hotspots.map(h => ({ id: h.id, title: h.title, pictureUrl: h.pictureUrl })))
        const viewer = new Viewer({
          container: viewerRef.current!,
          adapter: isVideo ? EquirectangularVideoAdapter : undefined,
          panorama: isVideo ? { source: mediaUrl } : mediaUrl,
          // panorama: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
          plugins: [
            GyroscopePlugin,
            StereoPlugin,
            ...(isVideo ? [VideoPlugin] : []),
            [
              MarkersPlugin,
              {
                markers: hotspots.map((hotspot) => {
                  const yaw = hotspot.position?.yaw ?? 0
                  const pitch =  hotspot.position?.pitch ?? 0
                  
                  return {
                    id: hotspot.id,
                    position: { yaw: `${yaw}deg`, pitch: `${pitch}deg` },

                    html: `
                      <div class="hotspot-marker ${isItemFound(hotspot.id) ? "found" : ""}">
                        <div class="hotspot-pulse"></div>
                        <div class="hotspot-icon">
                          ${getHotspotIcon(hotspot.type)}
                        </div>
                      </div>
                    `,
                    tooltip: hotspot.title,
                    data: hotspot,
                  }
                }),
              },
            ],
          ],
          navbar: [
            'autorotate', 
            'zoom', 
            'download', 
            'fullscreen', 
            'gyroscope'
          ],
          loadingImg: "/loading-screen-animation.png",
        })

        viewer.addEventListener("ready", () => {
          setIsLoading(false)
          setHasError(false)
          onViewerReady?.()
        })

        // viewer.addEventListener("panorama-error", (error) => {
        //   console.error("Panorama loading error:", error)
        //   setHasError(true)
        //   setIsLoading(false)
        //   onViewerError?.()
        // })

        try {
          const markersPlugin = viewer.getPlugin(MarkersPlugin)
          markersPlugin.addEventListener("select-marker", (e) => {
            try {
              const hotspot = e.marker.data as Hotspot
              onHotspotClick(hotspot)
            } catch (error) {
              console.error("Error handling marker selection:", error)
            }
          })
        } catch (error) {
          console.error("Error setting up marker events:", error)
          setHasError(true)
          setIsLoading(false)
          onViewerError?.()
        }

        viewerInstanceRef.current = viewer
      } catch (error) {
        console.error("Error initializing Photo Sphere Viewer:", error)
        setHasError(true)
        setIsLoading(false)
        onViewerError?.()
      }
    }

    initializeViewer().catch((error) => {
      console.error("Failed to initialize viewer:", error)
      setHasError(true)
      setIsLoading(false)
      onViewerError?.()
    })

    return () => {
      cleanupViewer()
    }
  }, [mediaUrl, isVideo, hotspots, isItemFound, onHotspotClick, onViewerReady, onViewerError])

  // Update markers when foundItems changes without recreating the viewer
  useEffect(() => {
    if (viewerInstanceRef.current) {
      try {
        const markersPlugin = viewerInstanceRef.current.getPlugin(MarkersPlugin)
        if (markersPlugin) {
          hotspots.forEach((hotspot) => {
            try {
              const marker = (markersPlugin as any).getMarker(hotspot.id)
              if (marker) {
                const isFound = isItemFound(hotspot.id)
                marker.update({
                  html: `
                    <div class="hotspot-marker ${isFound ? "found" : ""}">
                      <div class="hotspot-pulse"></div>
                      <div class="hotspot-icon">
                        ${getHotspotIcon(hotspot.type)}
                      </div>
                    </div>
                  `,
                })
              }
            } catch (error) {
              console.warn(`Error updating marker ${hotspot.id}:`, error)
            }
          })
        }
      } catch (error) {
        console.warn("Error updating markers:", error)
      }
    }
  }, [hotspots, isItemFound])

  if (hasError) {
    return null // Let parent handle error state
  }

  return (
    <>
      {isLoading && (
        <div className="w-full h-full flex items-center justify-center bg-black">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p>Loading 360° {isVideo ? "Video" : "Scene"}...</p>
          </div>
        </div>
      )}
      <div 
        ref={viewerRef} 
        className="w-full h-full" 
        style={{ display: isLoading ? "none" : "block" }} 
      />
    </>
  )
}
