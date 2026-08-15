"use client";

import { useEffect, useState } from "react";
import { HeaderSnapshot, Assessment } from "./types";
import { metrics } from "./assessment-store";
import { formatMMSS } from "./utils";

interface ScenarioHeaderProps {
  assessment: Assessment;
  activeScenarioId: string;
}

export function ScenarioHeader({ assessment, activeScenarioId }: ScenarioHeaderProps) {
  const [snap, setSnap] = useState<HeaderSnapshot>(() => {
    const totalItems = assessment.scenarios.reduce((acc, sc) => acc + sc.hotspots.length, 0);
    return metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems);
  });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const totalItems = assessment.scenarios.reduce((acc, sc) => acc + sc.hotspots.length, 0);
      setSnap(metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assessment, activeScenarioId]);

  return (
    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-3 lg:grid-cols-6">
      <Metric label="Scene Score" value={`${snap.sceneScore}`} sub="pts" />
      <Metric label="Items Found" value={`${snap.itemsFound}/${snap.totalItems}`} />
      <Metric
        label="Questions"
        value={`C ${snap.questionsCorrect} | I ${snap.questionsIncorrect}`}
        sub={`Total ${snap.questionsCorrect + snap.questionsIncorrect}`}
      />
      <Metric label="TOTAL SCORE" value={`${snap.totalScore}`} sub="pts" />
      <Metric label="Time" value={formatMMSS(snap.remainingSeconds)} sub="countdown" />
      <div className="flex items-center justify-center text-xs text-gray-500">Live · Updates</div>
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
      {sub ? <div className="text-[10px] text-gray-400">{sub}</div> : null}
    </div>
  );
}