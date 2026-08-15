"use client";

import clsx from "clsx";
import { Assessment } from "./types";

interface ScenarioSelectorProps {
  scenarios: Assessment["scenarios"];
  activeId: string;
  onChange: (id: string) => void;
}

export function ScenarioSelector({ scenarios, activeId, onChange }: ScenarioSelectorProps) {
  return (
    <div className="flex gap-2">
      {scenarios
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((s) => (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            className={clsx(
              "rounded-lg border px-3 py-1 text-sm",
              activeId === s.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:bg-gray-50"
            )}
          >
            {s.title}
          </button>
        ))}
    </div>
  );
}