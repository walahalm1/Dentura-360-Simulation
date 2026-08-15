import { create } from "zustand";
import { HeaderSnapshot } from "./types";

// =========================
// Zustand Store (selectors minimize re-renders)
// =========================
interface StudentResponse {
  hotspotId: string;
  choiceId?: string;
  isCorrect: boolean;
  responseTime: number;
  pointsEarned: number;
  timestamp: number;
}

interface InternalState {
  itemsFound: Record<string, Set<string>>;
  questionsCorrect: Record<string, number>;
  questionsIncorrect: Record<string, number>;
  pointsEarned: Record<string, number>;
  timerEndAt: Record<string, number>;
  hotspotState: Record<string, Record<string, { found: boolean; answered?: boolean; correct?: boolean }>>;
  studentResponses: StudentResponse[];
}

interface Actions {
  markFound: (scenarioId: string, hotspot: { id: string; points: number }) => void;
  setTimerEnd: (scenarioId: string, endAt: number) => void;
  markQuestion: (scenarioId: string, hotspotId: string, isCorrect: boolean, points: number) => void;
  addStudentResponse: (response: StudentResponse) => void;
  getStudentResponses: () => StudentResponse[];
  resetAssessment: () => void;
}

export const useAssessmentStore = create<InternalState & Actions>((set, get) => ({
  itemsFound: {},
  questionsCorrect: {},
  questionsIncorrect: {},
  pointsEarned: {},
  timerEndAt: {},
  hotspotState: {},
  studentResponses: [],

  markFound: (scenarioId, hotspot) =>
    set((s) => {
      const already = s.itemsFound[scenarioId]?.has(hotspot.id) ?? false;
      const nextSet = new Set(s.itemsFound[scenarioId] ?? []);
      if (!already) nextSet.add(hotspot.id);
      const itemsFound = { ...s.itemsFound, [scenarioId]: nextSet };

      const nextPoints = (s.pointsEarned[scenarioId] ?? 0) + (already ? 0 : (hotspot.points || 0));
      const pointsEarned = { ...s.pointsEarned, [scenarioId]: nextPoints };

      const prevHS = s.hotspotState[scenarioId] ?? {};
      const nextHS = { ...prevHS, [hotspot.id]: { ...(prevHS[hotspot.id] ?? { found: false }), found: true } };
      const hotspotState = { ...s.hotspotState, [scenarioId]: nextHS };

      return { itemsFound, pointsEarned, hotspotState };
    }),

  setTimerEnd: (scenarioId, endAt) =>
    set((s) => ({ timerEndAt: { ...s.timerEndAt, [scenarioId]: endAt } })),

  markQuestion: (scenarioId, hotspotId, isCorrect, points) =>
    set((s) => {
      const prevHS = s.hotspotState[scenarioId] ?? {};
      const prev = prevHS[hotspotId] || { found: false };
      if (prev.answered) return {} as any; // no-op if already answered

      const questionsCorrect = {
        ...s.questionsCorrect,
        [scenarioId]: (s.questionsCorrect[scenarioId] ?? 0) + (isCorrect ? 1 : 0),
      };
      const questionsIncorrect = {
        ...s.questionsIncorrect,
        [scenarioId]: (s.questionsIncorrect[scenarioId] ?? 0) + (!isCorrect ? 1 : 0),
      };
      const pointsEarned = {
        ...s.pointsEarned,
        [scenarioId]: (s.pointsEarned[scenarioId] ?? 0) + (isCorrect ? (points || 0) : 0),
      };

      const nextHS = {
        ...prevHS,
        [hotspotId]: { found: true, answered: true, correct: isCorrect },
      };
      const hotspotState = { ...s.hotspotState, [scenarioId]: nextHS };

      return { questionsCorrect, questionsIncorrect, pointsEarned, hotspotState };
    }),

  addStudentResponse: (response) =>
    set((s) => ({
      studentResponses: [...s.studentResponses, response]
    })),

  getStudentResponses: () => get().studentResponses,

  resetAssessment: () =>
    set({
      itemsFound: {},
      questionsCorrect: {},
      questionsIncorrect: {},
      pointsEarned: {},
      timerEndAt: {},
      hotspotState: {},
      studentResponses: [],
    }),
}));

// Wrapper API (keeps call sites unchanged)
export const metrics = {
  markFound: (scenarioId: string, hotspot: { id: string; points: number }) =>
    useAssessmentStore.getState().markFound(scenarioId, hotspot),
  setTimerEnd: (scenarioId: string, endAt: number) => useAssessmentStore.getState().setTimerEnd(scenarioId, endAt),
  markQuestion: (scenarioId: string, hotspotId: string, isCorrect: boolean, points: number) =>
    useAssessmentStore.getState().markQuestion(scenarioId, hotspotId, isCorrect, points),
  getSnapshot(scenarioId: string, totalItems: number): HeaderSnapshot {
    const s = useAssessmentStore.getState();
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
  getAssessmentSnapshot(assessment: any, activeScenarioId: string, totalItems: number): HeaderSnapshot {
    const s = useAssessmentStore.getState();
    
    // Calculate totals across all scenarios
    const totalItemsFound = assessment.scenarios.reduce((acc: number, sc: any) => acc + (s.itemsFound[sc.id]?.size ?? 0), 0);
    const totalQuestionsCorrect = assessment.scenarios.reduce((acc: number, sc: any) => acc + (s.questionsCorrect[sc.id] ?? 0), 0);
    const totalQuestionsIncorrect = assessment.scenarios.reduce((acc: number, sc: any) => acc + (s.questionsIncorrect[sc.id] ?? 0), 0);
    const totalScore = assessment.scenarios.reduce((acc: number, sc: any) => acc + (s.pointsEarned[sc.id] ?? 0), 0);
    
    // Current scenario score
    const currentScenarioScore = s.pointsEarned[activeScenarioId] ?? 0;
    
    // Use assessment timer (all scenarios should have the same timer end time)
    const endAt = s.timerEndAt[activeScenarioId] ?? 0;
    const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
    
    return {
      itemsFound: totalItemsFound,
      totalItems,
      questionsCorrect: totalQuestionsCorrect,
      questionsIncorrect: totalQuestionsIncorrect,
      sceneScore: currentScenarioScore,
      totalScore: totalScore,
      remainingSeconds: remaining,
    };
  },
  getHotspotStatus(scenarioId: string, hotspotId: string) {
    const s = useAssessmentStore.getState();
    return s.hotspotState[scenarioId]?.[hotspotId];
  },
  addStudentResponse: (response: StudentResponse) => useAssessmentStore.getState().addStudentResponse(response),
  getStudentResponses: () => useAssessmentStore.getState().getStudentResponses(),
  resetAssessment: () => useAssessmentStore.getState().resetAssessment(),
};

export function useMetricsSelector<T>(selector: (s: InternalState) => T): T {
  // Default equality (Object.is) is sufficient; selectors return new refs only on real changes.
  return useAssessmentStore(selector as any) as unknown as T;
}
