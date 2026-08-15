import { create } from "zustand";
import { HeaderSnapshot } from "./types";

interface MetricsState {
  itemsFound: Record<string, Set<string>>; // scenarioId -> found hotspot ids
  questionsCorrect: Record<string, number>;
  questionsIncorrect: Record<string, number>;
  pointsEarned: Record<string, number>; // scenarioId -> points
  timerEndAt: Record<string, number>; // scenarioId -> epoch ms when ends

  markFound: (scenarioId: string, hotspot: { id: string; points: number }) => void;
  setTimerEnd: (scenarioId: string, endAt: number) => void;
  markQuestion: (
    scenarioId: string,
    hotspotId: string,
    isCorrect: boolean,
    points: number
  ) => void;
  getSnapshot: (scenarioId: string, totalItems: number) => HeaderSnapshot;
}

export const useMetricsStore = create<MetricsState>((set, get) => ({
  itemsFound: {},
  questionsCorrect: {},
  questionsIncorrect: {},
  pointsEarned: {},
  timerEndAt: {},

  markFound: (scenarioId, hotspot) =>
    set((state) => {
      const current = new Set(state.itemsFound[scenarioId] ?? []);
      const already = current.has(hotspot.id);
      if (!already) {
        current.add(hotspot.id);
        const points = (state.pointsEarned[scenarioId] ?? 0) + (hotspot.points || 0);
        return {
          itemsFound: { ...state.itemsFound, [scenarioId]: current },
          pointsEarned: { ...state.pointsEarned, [scenarioId]: points },
        };
      }
      return state;
    }),

  setTimerEnd: (scenarioId, endAt) =>
    set((state) => ({ timerEndAt: { ...state.timerEndAt, [scenarioId]: endAt } })),

  markQuestion: (scenarioId, _hotspotId, isCorrect, points) =>
    set((state) => {
      const corr = (state.questionsCorrect[scenarioId] ?? 0) + (isCorrect ? 1 : 0);
      const incorr = (state.questionsIncorrect[scenarioId] ?? 0) + (!isCorrect ? 1 : 0);
      const pts = (state.pointsEarned[scenarioId] ?? 0) + (isCorrect ? points : 0);
      return {
        questionsCorrect: { ...state.questionsCorrect, [scenarioId]: corr },
        questionsIncorrect: { ...state.questionsIncorrect, [scenarioId]: incorr },
        pointsEarned: { ...state.pointsEarned, [scenarioId]: pts },
      };
    }),

  getSnapshot: (scenarioId, totalItems) => {
    const s = get();
    const found = s.itemsFound[scenarioId]?.size ?? 0;
    const corr = s.questionsCorrect[scenarioId] ?? 0;
    const incorr = s.questionsIncorrect[scenarioId] ?? 0;
    const score = s.pointsEarned[scenarioId] ?? 0;
    const endAt = s.timerEndAt[scenarioId] ?? 0;
    const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
    return {
      itemsFound: found,
      totalItems,
      questionsCorrect: corr,
      questionsIncorrect: incorr,
      sceneScore: score,
      totalScore: score,
      remainingSeconds: remaining,
    };
  },
}));
