"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Assessment } from "./types";
import { metrics } from "./assessment-store";
import { degToRad } from "./utils";
import { Modal } from "./Modal";
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { HotspotStyles } from "./HotspotStyles";
import { VideoPlugin } from "@photo-sphere-viewer/video-plugin";
import { EquirectangularVideoAdapter } from "@photo-sphere-viewer/equirectangular-video-adapter";
import Image from "next/image";

interface SceneViewerProps {
  scenario: Assessment["scenarios"][number];
}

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

export function SceneViewer({ scenario }: SceneViewerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any | null>(null);
  const markersRef = useRef<any | null>(null);
  const onSelectRef = useRef<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalState, setModalState] = useState<{
    hotspot?: Assessment["scenarios"][number]["hotspots"][number];
    lockedChoices?: boolean;
    chosenId?: string;
    correctness?: boolean;
  }>({});

  // Debug modal state changes
  useEffect(() => {
    console.log("Modal state changed:", modalState);
  }, [modalState]);

  const handleAnswer = useCallback(
    (choiceId: string) => {
      if (!modalState.hotspot || !modalState.hotspot.choices) return;
      const hs = metrics.getHotspotStatus(scenario.id, modalState.hotspot.id);
      if (hs?.answered) return; // prevent re-answering
      const choice = modalState.hotspot.choices.find((c) => c.id === choiceId);
      if (!choice) return;
      const correct = !!choice.correct;
      
      // Track the response time (simplified - you might want to track actual time spent on hotspot)
      const responseTime = 5; // Default 5 seconds, could be made more sophisticated
      const pointsEarned = correct ? (modalState.hotspot!.points || 0) : 0;
      
      // Add student response to the store
      metrics.addStudentResponse({
        hotspotId: modalState.hotspot!.id,
        choiceId: choiceId,
        isCorrect: correct,
        responseTime: responseTime,
        pointsEarned: pointsEarned,
        timestamp: Date.now()
      });
      
      setModalState((s) => ({ ...s, lockedChoices: true, chosenId: choiceId, correctness: correct }));
      metrics.markQuestion(scenario.id, modalState.hotspot!.id, correct, modalState.hotspot!.points || 0);
    },
    [modalState.hotspot, scenario.id]
  );

  useEffect(() => {
    if (!ref.current) return;
    let viewer: any | null = null;
    let isMounted = true;

    (async () => {
      try {
        if (!isMounted) return;
        setLoading(true);
        setError(null);

        const pano = scenario.mediaUrl;
        if (!pano || typeof pano !== "string") {
          setError("Invalid media URL");
          setLoading(false);
          return;
        }
        console.log("setting markers for scenario:", scenario.id);
        const markers = scenario.hotspots.map((h) => ({
          id: `m_${h.id}`,
          position: { yaw: degToRad(h.yaw), pitch: degToRad(h.pitch) },
          // position: { yaw: degToRad(20), pitch: degToRad(-10) },
          html: `
          <div class="hotspot-marker ${metrics.getHotspotStatus(scenario.id, h.id)?.found ? "found" : ""}">
              <div class="hotspot-pulse"></div>
              <div class="hotspot-icon">
                ${getHotspotIcon(h.type)}
              </div>
            </div>
          `,
          tooltip: h.title,
          data: h,
        }));

        // Handle different media types
        if (scenario.type === "regular-image" || scenario.type === "regular-video") {
          setLoading(false);
          return; // Early return for regular images - they'll be handled in the render
        }

        const baseConfig = {
          container: ref.current!,
          caption: scenario.title,
          touchmoveTwoFingers: true,
          mousewheelCtrlKey: true,
          plugins: [MarkersPlugin.withConfig({ markers })],
          loadingTxt: "Loading...",
          defaultZoomLvl: 0,
          maxFov: 90,
          minFov: 30,
        };

        if (scenario.type === "360-video") {
          viewer = new Viewer({
            ...baseConfig,
            adapter: EquirectangularVideoAdapter,
            plugins: [
              ...baseConfig.plugins,
              VideoPlugin
            ],
            panorama: {
              source: pano,
              autoplay: false,
            },
          });
        } else if (scenario.type === "360-image") {
          viewer = new Viewer({
            ...baseConfig,
            panorama: pano,
          });
        }

        if (!isMounted) {
          viewer?.destroy();
          return;
        }

        if (viewer) {
          viewerRef.current = viewer;
          const markersPlugin = viewer.getPlugin(MarkersPlugin);
          markersRef.current = markersPlugin;

          viewer.addEventListener("ready", () => {
            if (isMounted) {
              markers.forEach((m: any) => {
                const ms = metrics.getHotspotStatus(scenario.id, m.data?.id ?? m.id);
                if (ms?.found) {
                  try {
                    markersPlugin.updateMarker({ id: m.id, svgStyle: { fill: "#3b82f6", stroke: "#1e3a8a" } });
                  } catch (error) {
                    console.warn("Could not update marker:", m.id, error);
                  }
                }
              });
              setLoading(false);
            }
          });

          viewer.addEventListener("panorama-loaded", () => {
            if (isMounted) {
              setLoading(false);
            }
          });

          viewer.addEventListener("error", (e: any) => {
            if (isMounted) {
              console.error("Viewer error:", e);
              setError("Failed to initialize viewer");
              setLoading(false);
            }
          });

          // User click: create generated pin (decorative by default)
          viewer.addEventListener("click", ({ data }: any) => {
            if (!data?.rightclick) {
              const id = `#${Math.random().toString(36).slice(2)}`;
              markersPlugin.addMarker({
                id,
                position: { yaw: data.yaw, pitch: data.pitch },
                circle: 10,
                svgStyle: { fill: "#ef4444", stroke: "#991b1b" },
                tooltip: "Generated pin",
                data: { generated: true },
              });
            }
          });

          // Select marker: set one-way color and open modal
          const onSelect = ({ marker, doubleClick, rightClick }: any) => {
            if (!isMounted) return;
            handleMarkerSelect(marker, doubleClick, rightClick, markersPlugin);
          };

          onSelectRef.current = onSelect;
          markersPlugin.addEventListener("select-marker", onSelect);
        }

        } catch (e: any) {
          if (isMounted) {
            console.error("Failed to load media or initialize viewer", e);
            setError("Failed to load viewer");
            setLoading(false);
          }
        }
    })();

    return () => {
      isMounted = false;
      if (markersRef.current && onSelectRef.current) {
        try {
          markersRef.current.removeEventListener("select-marker", onSelectRef.current);
        } catch {}
      }
      if (viewer) {
        try {
          viewer.destroy();
        } catch (e) {
          console.warn("PSV destroy warning:", e);
        }
      }
    };
  }, [scenario]);

  const handleMarkerSelect = (marker: any, doubleClick: boolean, rightClick: boolean, markersPlugin?: any) => {
    console.log("Marker selected:", marker);
    const data = marker?.config?.data || marker?.data;
    console.log("Marker data:", data);
    
    if (!data) {
      console.log("No data found in marker");
      return;
    }

    // One-way state: if not already found, set blue; otherwise keep current color
    const status = metrics.getHotspotStatus(scenario.id, data.id ?? marker.id);
    if (!status?.found) {
      if (markersPlugin) {
        markersPlugin.updateMarker({
          id: marker.id,
          svgStyle: { fill: "#3b82f6", stroke: "#1e3a8a" },
        });
      }
      const calcPoints = data.type === 'choice'? 0: data.points
      metrics.markFound(scenario.id, { id: data.id ?? marker.id, points: calcPoints });
      
      // Track finding hotspots (for info and interaction types)
      if (data.type === 'info' || data.type === 'interaction') {
        metrics.addStudentResponse({
          hotspotId: data.id ?? marker.id,
          choiceId: undefined,
          isCorrect: true, // Finding info/interaction hotspots is always correct
          responseTime: 3, // Default time for finding hotspots
          pointsEarned: data.points || 0,
          timestamp: Date.now()
        });
      }
    }

    // Open modal (choices locked if already answered)
    const alreadyAnswered = !!status?.answered;
    setModalState({ 
      hotspot: { ...data }, 
      lockedChoices: alreadyAnswered, 
      chosenId: undefined, 
      correctness: status?.correct 
    });

    // Manage generated pins
    if (data.generated && doubleClick && markersPlugin) {
      markersPlugin.removeMarker(marker);
    }
    if (data.generated && rightClick && markersPlugin) {
      markersPlugin.updateMarker({ id: marker.id, svgStyle: { fill: "#3b82f6", stroke: "#1e3a8a" } });
    }
  };

  const handleImageHotspotClick = (hotspot: any) => {
    // Track finding hotspots for regular images too
    const status = metrics.getHotspotStatus(scenario.id, hotspot.id);
    if (!status?.found && (hotspot.type === 'info' || hotspot.type === 'interaction')) {
      metrics.addStudentResponse({
        hotspotId: hotspot.id,
        choiceId: undefined,
        isCorrect: true, // Finding info/interaction hotspots is always correct
        responseTime: 3, // Default time for finding hotspots
        pointsEarned: hotspot.points || 0,
        timestamp: Date.now()
      });
    }
    
    handleMarkerSelect({
      config: { data: hotspot },
      id: `m_${hotspot.id}`
    }, false, false);
  };

  return (
    <div className="rounded-2xl bg-white p-2 shadow-sm">
      <HotspotStyles />
      <div ref={ref} className="relative aspect-video w-full overflow-hidden rounded-xl border">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
              <p className="text-sm text-gray-600">Loading media...</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-50">
            <div className="text-center">
              <p className="mb-2 text-red-600">Error: {error}</p>
              <p className="text-sm text-gray-600">Check console for details</p>
            </div>
          </div>
        )}
        {scenario.type === "regular-image" && (
          <div className="relative w-full h-full">
            <Image
              src={scenario.mediaUrl}
              alt={scenario.title}
              fill
              style={{ objectFit: "contain" }}
              priority
            />
            {scenario.hotspots.map((hotspot) => {
              const status = metrics.getHotspotStatus(scenario.id, hotspot.id);
              return (
                <button
                  key={hotspot.id}
                  onClick={() => handleImageHotspotClick(hotspot)}
                  className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 hotspot-marker ${
                    status?.found ? "found" : ""
                  }`}
                  style={{
                    left: `${(hotspot.yaw / 360) * 100}%`,
                    top: `${(hotspot.pitch / 180) * 100}%`,
                  }}
                >
                  <div className="hotspot-pulse"></div>
                  <div className="hotspot-icon">
                    {getHotspotIcon(hotspot.type)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {scenario.type === "regular-video" && (
          <div className="relative w-full h-full bg-black">
            <video
              src={scenario.mediaUrl}
              controls
              className="absolute inset-0 w-full h-full object-contain"
              playsInline
              preload="metadata"
            />
            {scenario.hotspots.map((hotspot) => {
              const status = metrics.getHotspotStatus(scenario.id, hotspot.id);
              return (
                <button
                  key={hotspot.id}
                  onClick={() => handleImageHotspotClick(hotspot)}
                  className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 hotspot-marker ${
                    status?.found ? "found" : ""
                  }`}
                  style={{
                    left: `${(hotspot.yaw / 360) * 100}%`,
                    top: `${(hotspot.pitch / 180) * 100}%`,
                  }}
                >
                  <div className="hotspot-pulse"></div>
                  <div className="hotspot-icon">
                    {getHotspotIcon(hotspot.type)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <Modal
        open={!!modalState.hotspot}
        onClose={() => setModalState({})}
        hotspot={modalState.hotspot}
        locked={modalState.lockedChoices}
        chosenId={modalState.chosenId}
        onAnswer={(id) => handleAnswer(id)}
      />
    </div>
  );
}
