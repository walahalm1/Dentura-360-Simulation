"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, Check, X } from "lucide-react";

// Import styles for Photo Sphere Viewer and its plugins.
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";
import "@photo-sphere-viewer/video-plugin/index.css";

export interface PositionPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onPositionSelect: (position: { yaw: number; pitch: number }) => void;
  mediaUrl: string;
  mediaType: "360-image" | "360-video" | "regular-image" | "regular-video";
  currentPosition?: { yaw: number; pitch: number };
}

/**
 * PositionPicker displays a Photo Sphere Viewer instance that lets a user
 * right‑click anywhere on a 360° panorama to choose a yaw/pitch coordinate.
 * The selected coordinate is previewed with a marker and can be saved via
 * the "Save Hotspot" button. The component supports both images and videos
 * and gracefully handles unsupported media types or loading errors.
 */
export function PositionPicker({
  isOpen,
  onClose,
  onPositionSelect,
  mediaUrl,
  mediaType,
  currentPosition = { yaw: 0, pitch: 0 },
}: PositionPickerProps) {
  // Refs to the viewer container and plugin instances
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any | null>(null);
  const markersPluginRef = useRef<any | null>(null);

  // Local state for UI feedback
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<
    { yaw: number; pitch: number } | null
  >(null);
  const [currentViewPosition, setCurrentViewPosition] = useState<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  /**
   * Clears the selected marker and resets the preview.
   */
  const handleClear = useCallback(() => {
    setSelectedPosition(null);
    if (markersPluginRef.current) {
      try {
        markersPluginRef.current.removeMarker("selected-marker");
      } catch {
        /* ignore */
      }
    }
  }, []);

  /**
   * Saves the currently selected position and closes the picker.
   */
  const handleSave = useCallback(() => {
    if (selectedPosition) {
      onPositionSelect(selectedPosition);
      onClose();
    }
  }, [selectedPosition, onPositionSelect, onClose]);

  /**
   * Converts radians to degrees.
   */
  const radToDeg = (rad: number): number => (rad * 180) / Math.PI;

  // Initialise Photo Sphere Viewer when the dialog is open or when inputs change.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    let timeoutId: NodeJS.Timeout | null = null;

    async function initViewer() {
      setIsLoading(true);
      setHasError(null);

      // Destroy any existing viewer
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          /* ignore */
        }
        viewerRef.current = null;
        markersPluginRef.current = null;
      }

      // Ensure we have a valid media URL and type
      if (
        mediaType === "regular-image" ||
        mediaType === "regular-video" ||
        !mediaUrl ||
        typeof mediaUrl !== "string"
      ) {
        setHasError("Position picker only works with 360° content");
        setIsLoading(false);
        return;
      }

      try {
        // Dynamically load modules
        const [
          { Viewer },
          { MarkersPlugin },
          { VideoPlugin },
          { EquirectangularVideoAdapter },
          { GyroscopePlugin },
          { StereoPlugin },
        ] = await Promise.all([
          import("@photo-sphere-viewer/core"),
          import("@photo-sphere-viewer/markers-plugin"),
          import("@photo-sphere-viewer/video-plugin"),
          import("@photo-sphere-viewer/equirectangular-video-adapter"),
          import("@photo-sphere-viewer/gyroscope-plugin"),
          import("@photo-sphere-viewer/stereo-plugin"),
        ]);
        if (cancelled) return;

        const container = containerRef.current;
        if (!container) {
          console.error("Container not found");
          setHasError("Failed to mount 360° viewer");
          setIsLoading(false);
          return;
        }

        // Clear container content and ensure proper sizing
        container.innerHTML = '';
        container.style.width = '100%';
        container.style.height = '500px';
        container.style.minHeight = '500px';

        // Prepare initial markers for current position if provided
        const initialMarkers: any[] = [];
        if (currentPosition) {
          initialMarkers.push({
            id: "current-marker",
            position: {
               yaw: (currentPosition.yaw * Math.PI) / 180, 
               pitch: (currentPosition.pitch * Math.PI) / 180 
            },
            html: `
              <div style="position:relative;width:30px;height:30px;transform:translate(-50%,-50%);cursor:pointer;">
                <div style="position:absolute;top:50%;left:50%;width:30px;height:30px;background:#10b981;border-radius:50%;transform:translate(-50%,-50%);animation:positionPulse 2s infinite;opacity:0.7;"></div>
                <div style="position:absolute;top:50%;left:50%;width:20px;height:20px;color:white;transform:translate(-50%,-50%);z-index:1;display:flex;align-items:center;justify-content:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
                    <circle cx="12" cy="12" r="3" fill="currentColor"/>
                  </svg>
                </div>
              </div>
              <style>
                @keyframes positionPulse {
                  0% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                  50% { transform: translate(-50%,-50%) scale(1.2); opacity: 0.4; }
                  100% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                }
              </style>
            `,
            size: { width: 30, height: 30 },
             anchor: 'bottom center',
             tooltip: 'Current hotspot position'
          });
        }

        // Common configuration
        const commonOptions: any = {
          container,
          touchmoveTwoFingers: true,
          mousewheelCtrlKey: true,
          navbar: ["zoom", "fullscreen"],
          defaultLat: 0,
          defaultLong: 0,
          defaultZoomLvl: 50,
          loadingTxt: "Loading 360° viewer...",
          events: {
            ready: () => {
              console.log("Viewer ready event triggered");
              if (cancelled) return;
              setIsLoading(false);
              // centre view on current position
              if (currentPosition) {
                viewer.animate({
                  latitude: (currentPosition.pitch * Math.PI) / 180,
                  longitude: (currentPosition.yaw * Math.PI) / 180,
                });
              }
              viewer.resize();
            },
            'panorama-loaded': () => {
              console.log("Panorama loaded event triggered");
              if (cancelled) return;
              setIsLoading(false);
              if (currentPosition) {
                viewer.animate({
                  latitude: (currentPosition.pitch * Math.PI) / 180,
                  longitude: (currentPosition.yaw * Math.PI) / 180,
                });
              }
              viewer.resize();
            },
            error: (e: any) => {
              console.error("Viewer error:", e);
              if (cancelled) return;
              setHasError("Failed to load 360° content");
              setIsLoading(false);
            },
            'position-updated': (e: any, position: any) => {
              const yawDeg = radToDeg(position.longitude);
              const pitchDeg = radToDeg(position.latitude);
              const normalYaw = ((yawDeg % 360) + 360) % 360;
              const normalPitch = pitchDeg;
              setCurrentViewPosition({ yaw: normalYaw, pitch: normalPitch });
            }
          }
        };

        let viewer: any;
        console.log("Initializing Photo Sphere Viewer with:", { mediaType, mediaUrl, container: container.offsetWidth + 'x' + container.offsetHeight });
        
        if (mediaType === "360-video") {
          viewer = new Viewer({
            ...commonOptions,
            adapter: EquirectangularVideoAdapter,
            panorama: { source: mediaUrl },
            plugins: [
              GyroscopePlugin,
              StereoPlugin,
              VideoPlugin,
              [MarkersPlugin, { markers: initialMarkers }],
            ],
          });
        } else {
          viewer = new Viewer({
            ...commonOptions,
            panorama: mediaUrl,
            plugins: [
              GyroscopePlugin,
              StereoPlugin,
              [MarkersPlugin, { markers: initialMarkers }],
            ],
          });
        }
        
        console.log("Photo Sphere Viewer created:", viewer);
        
        viewerRef.current = viewer;
        const markersPlugin = viewer.getPlugin(MarkersPlugin);
        markersPluginRef.current = markersPlugin;

        // Add click event listener after viewer is created
        viewer.addEventListener('click', (e: any) => {
          console.log("Viewer click event triggered!", e);
          
          // Check if it's a right click
          if (e.originalEvent && e.originalEvent.button === 2) {
            return;
          }

          // Get the current position from the viewer
          const position = viewer.getPosition();
          if (!position) {
            console.log("No position data available");
            return;
          }

          const yawDeg = radToDeg(position.yaw);
          const pitchDeg = radToDeg(position.pitch);
          const normalYaw = ((yawDeg % 360) + 360) % 360;
          const normalPitch = pitchDeg;

          console.log("Selected position:", { yaw: normalYaw, pitch: normalPitch });
          setSelectedPosition({ yaw: normalYaw, pitch: normalPitch });

          if (markersPluginRef.current) {
            try {
              markersPluginRef.current.removeMarker("selected-marker");
            } catch {
              /* ignore */
            }

            markersPluginRef.current.addMarker({
              id: "selected-marker",
              position: {
                yaw: position.yaw,
                pitch: position.pitch
              },
              html: `
                <div style="position:relative;width:30px;height:30px;transform:translate(-50%,-50%);cursor:pointer;"></div>
                  <div style="position:absolute;top:50%;left:50%;width:30px;height:30px;background:#ef4444;border-radius:50%;transform:translate(-50%,-50%);animation:positionPulse 2s infinite;opacity:0.7;"></div>
                  <div style="position:absolute;top:50%;left:50%;width:20px;height:20px;color:white;transform:translate(-50%,-50%);z-index:1;display:flex;align-items:center;justify-content:center;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
                      <circle cx="12" cy="12" r="3" fill="currentColor"/>
                    </svg>
                  </div>
                </div>
                <style>
                  @keyframes positionPulse {
                    0% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                    50% { transform: translate(-50%,-50%) scale(1.2); opacity: 0.4; }
                    100% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                  }
                </style>
              `,
              size: { width: 30, height: 30 },
              anchor: 'bottom center',
              tooltip: 'Selected position',
              data: { generated: true }
            });
          }
        });

        // Handle marker selection events
        markersPlugin.addEventListener('select-marker', ({ marker, doubleClick, rightClick }: any) => {
          if (marker.data?.generated) {
            if (doubleClick) {
              markersPlugin.removeMarker(marker);
              setSelectedPosition(null);
            } else if (rightClick) {
              markersPlugin.updateMarker({
                id: marker.id,
                html: `
                  <div style="position:relative;width:30px;height:30px;transform:translate(-50%,-50%);cursor:pointer;">
                    <div style="position:absolute;top:50%;left:50%;width:30px;height:30px;background:#10b981;border-radius:50%;transform:translate(-50%,-50%);animation:positionPulse 2s infinite;opacity:0.7;"></div>
                    <div style="position:absolute;top:50%;left:50%;width:20px;height:20px;color:white;transform:translate(-50%,-50%);z-index:1;display:flex;align-items:center;justify-content:center;">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
                        <circle cx="12" cy="12" r="3" fill="currentColor"/>
                      </svg>
                    </div>
                  </div>
                  <style>
                    @keyframes positionPulse {
                      0% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                      50% { transform: translate(-50%,-50%) scale(1.2); opacity: 0.4; }
                      100% { transform: translate(-50%,-50%) scale(1); opacity: 0.7; }
                    }
                  </style>
                `
              });
            }
          }
        });

      } catch (error) {
        console.error("Failed to initialize Photo Sphere Viewer:", error);
        if (!cancelled) {
          setHasError("Failed to initialize 360° viewer");
          setIsLoading(false);
        }
      }
    }

    // Start initialisation after a short delay to ensure container is mounted
    timeoutId = setTimeout(() => {
      initViewer();
    }, 200);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      cancelled = true;
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {
          /* ignore */
        }
        viewerRef.current = null;
      }
      markersPluginRef.current = null;
    };
  }, [isOpen, mediaUrl, mediaType, currentPosition]);

  // Resize the viewer when the modal opens
  useEffect(() => {
    if (isOpen && viewerRef.current) {
      const timer = setTimeout(() => {
        try {
          viewerRef.current.resize();
        } catch {
          /* ignore */
        }
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Render the dialog and viewer
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Place Hotspot
          </DialogTitle>
          <DialogDescription>
              Click anywhere on the 360° view to select the position for your hotspot.
            {currentPosition && (
              <span className="block mt-1 text-sm text-blue-600">
                Current position: {Number(currentPosition.yaw).toFixed(1)}°,
                {" "}
                {Number(currentPosition.pitch).toFixed(1)}°
              </span>
            )}
            <span className="block mt-1 text-sm text-gray-600">
              Current view: {Number(currentViewPosition.yaw).toFixed(1)}°,
              {" "}
              {Number(currentViewPosition.pitch).toFixed(1)}°
            </span>
          </DialogDescription>
        </DialogHeader>

        {/* Viewer container */}
        <div className="relative">
          <div
            ref={containerRef}
            className="w-full h-[500px] relative"
            style={{ minHeight: "500px" }}
          />
          {/* {isLoading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2" />
                <p className="text-gray-600">Loading 360° viewer...</p>
              </div>
            </div>
          )} */}
          {hasError && (
            <div className="absolute inset-0 bg-red-50 flex items-center justify-center z-10">
              <div className="text-center">
                <X className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-red-600">{hasError}</p>
              </div>
            </div>
          )}
          {selectedPosition && (
            <div className="absolute top-4 right-4 bg-white rounded-lg p-3 shadow-lg z-10">
              <div className="flex items-center gap-2 mb-2">
                <Check className="h-4 w-4 text-green-500" />
                <span className="font-medium text-green-700">Marker placed</span>
              </div>
              <div className="text-sm text-gray-600">
                <div>Yaw: {Number(selectedPosition.yaw).toFixed(1)}°</div>
                <div>Pitch: {Number(selectedPosition.pitch).toFixed(1)}°</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with actions */}
        <div className="p-6 pt-0 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {selectedPosition && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Check className="h-3 w-3" />
                Selected: {Number(selectedPosition.yaw).toFixed(1)}°,
                {" "}
                {Number(selectedPosition.pitch).toFixed(1)}°
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClear} disabled={!selectedPosition}>
              Clear
            </Button>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {selectedPosition && (
              <Button onClick={handleSave}>
                <Check className="h-4 w-4 mr-2" />
                Save Hotspot
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}