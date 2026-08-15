"use client";

import clsx from "clsx";
import { Assessment } from "./types";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  hotspot?: Assessment["scenarios"][number]["hotspots"][number];
  locked?: boolean;
  chosenId?: string;
  onAnswer?: (choiceId: string) => void;
}

export function Modal({
  open,
  onClose,
  hotspot,
  locked,
  chosenId,
  onAnswer,
}: ModalProps) {
  if (!open || !hotspot) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-lg font-semibold">{hotspot.title}</h4>
          <button onClick={onClose} className="rounded-md border px-2 py-1 text-sm hover:bg-gray-50">
            Close
          </button>
        </div>
        <p className="mb-3 text-sm text-gray-700">{hotspot.content}</p>

        {hotspot.type === "info" && (
          <div className="text-sm text-gray-600">Review the information and continue exploring.</div>
        )}

        {hotspot.type === "interaction" && (
          <div className="text-sm text-gray-600">Interaction recorded. You may close this dialog.</div>
        )}

        {hotspot.type === "choice" && hotspot.choices && (
          <div className="space-y-2">
            {hotspot.choices.map((c) => {
              const isChosen = c.id === chosenId;
              const stateClass =
                locked && c.correct
                  ? "border-blue-400 bg-blue-50"
                  : locked && isChosen && !c.correct
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200";
              return (
                <button
                  key={c.id}
                  disabled={!!locked}
                  onClick={() => onAnswer && onAnswer(c.id)}
                  className={clsx(
                    "block w-full rounded-lg border p-2 text-left text-sm hover:bg-gray-50",
                    stateClass,
                    locked ? "cursor-not-allowed opacity-80" : ""
                  )}
                >
                  <div className="font-medium">{c.text}</div>
                  {locked && isChosen && !c.correct && (
                    <div className="text-xs text-red-600">{c.explanation}</div>
                  )}
                  {locked && c.correct && (
                    <div className="text-xs text-blue-600">{c.explanation}</div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}