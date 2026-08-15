"use client"

export function HotspotStyles() {
  return (
    <style jsx global>{`
      .hotspot-marker {
        position: relative;
        width: 40px;
        height: 40px;
        cursor: pointer;
        background: none;
        border: none;
      }
      
      .hotspot-marker.found .hotspot-pulse {
        border-color: #10b981;
      }
      
      .hotspot-marker.found .hotspot-icon {
        background: #10b981;
      }
      
      .hotspot-pulse {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 40px;
        height: 40px;
        border: 2px solid #0ea5e9;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        animation: pulse 2s infinite;
      }
      
      .hotspot-icon {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 24px;
        height: 24px;
        background: #0ea5e9;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        transform: translate(-50%, -50%);
        z-index: 1;
      }
      
      @keyframes pulse {
        0% {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }
        70% {
          transform: translate(-50%, -50%) scale(1.4);
          opacity: 0;
        }
        100% {
          transform: translate(-50%, -50%) scale(1.4);
          opacity: 0;
        }
      }
    `}</style>
  )
}
