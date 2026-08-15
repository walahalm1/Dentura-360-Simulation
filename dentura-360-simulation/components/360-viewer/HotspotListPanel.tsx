"use client";

import { useMemo } from "react";
import clsx from "clsx";
import { Assessment } from "./types";
import { useMetricsSelector } from "./assessment-store";

interface HotspotListPanelProps {
  scenario: Assessment["scenarios"][number];
}

export function HotspotListPanel({ scenario }: HotspotListPanelProps) {
  const foundSet = useMetricsSelector((s) => s.itemsFound[scenario.id]);
  const foundIds = useMemo(() => new Set(foundSet ?? []), [foundSet]);
  
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-semibold">Hotspots</h3>
      <ul className="space-y-2">
        {scenario.hotspots.map((h) => (
          <li
            key={h.id}
            className={clsx(
              "flex items-center justify-between rounded-lg border p-2 text-sm",
              foundIds.has(h.id) ? "border-blue-300 bg-blue-50" : "border-gray-200"
            )}
          >
            <span>{h.title}</span>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-gray-500">Type: {h.type}</span>
              <span className="text-[11px] text-gray-500">Points: {h.points}</span>
              <span className="text-[11px] text-gray-500">Pitch: {h.pitch}</span>
              <span className="text-[11px] text-gray-500">Yaw: {h.yaw}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}