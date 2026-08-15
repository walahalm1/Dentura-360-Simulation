"use client";

import { useEffect, useMemo, useState } from "react";
import { Assessment, AssessmentResult } from "./types";
import { useAssessmentStore, metrics } from "./assessment-store";
import { validateAssessment, degToRad, formatMMSS } from "./utils";
import { ScenarioHeader } from "./ScenarioHeader";
import { ScenarioSelector } from "./ScenarioSelector";
import { SceneViewer } from "./SceneViewerComponent";
import { HotspotListPanel } from "./HotspotListPanel";
import { ScoreModal } from "../score-modal";
import { useAppSelector } from "@/store/hooks";
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";

// =========================
// Assessment Page (manages assessment and scenario selection)
// =========================
interface AssessmentPageProps {
  assessment: Assessment;
}

export default function AssessmentPage({ assessment }: AssessmentPageProps) {
  console.log("assessment", assessment);
  const { user } = useAppSelector((state) => state.auth);
  const [activeScenarioId, setActiveScenarioId] = useState<string>(assessment.scenarios[0].id);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showMaxAttemptsModal, setShowMaxAttemptsModal] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assessmentStartTime, setAssessmentStartTime] = useState<number>(Date.now());
  const [currentAttempts, setCurrentAttempts] = useState(0);

  const activeScenarioIndex = useMemo(
    () => assessment.scenarios.findIndex((s) => s.id === activeScenarioId),
    [assessment.scenarios, activeScenarioId]
  );
  const activeScenario = useMemo(
    () => assessment.scenarios[activeScenarioIndex]!,
    [assessment.scenarios, activeScenarioIndex]
  );

  useEffect(() => {
    const checkAttempts = async () => {
      if (!user?.id) return;

      try {
        const response = await fetch(`/api/assessment-results?studentId=${user.id}&assessmentId=${assessment.id}`, {
          headers: {
            'x-user-id': user.id,
            'x-user-role': 'student'
          }
        });

        if (response.ok) {
          const results = await response.json();
          const attempts = results.length;
          setCurrentAttempts(attempts);

          if (assessment.maxAttempts && attempts >= assessment.maxAttempts) {
            setShowMaxAttemptsModal(true);
            return;
          }
        }

        // Set the assessment start time when component mounts
        setAssessmentStartTime(Date.now());
        
        const endAt = Date.now() + (assessment.timeLimit ? assessment.timeLimit * 60 * 1000 : 300000);
        // Set timer for all scenarios at once (assessment-level timer)
        assessment.scenarios.forEach(scenario => {
          metrics.setTimerEnd(scenario.id, endAt);
        });

      } catch (error) {
        console.error("Error checking attempts:", error);
      }
    };

    checkAttempts();
  }, [assessment.scenarios, assessment.timeLimit, assessment.id, assessment.maxAttempts, user?.id]);

  const totalItems = assessment.scenarios.reduce((acc, sc) => acc + sc.hotspots.length, 0);

  const goPrev = () => {
    if (activeScenarioIndex > 0) setActiveScenarioId(assessment.scenarios[activeScenarioIndex - 1].id);
  };
  const goNext = () => {
    if (activeScenarioIndex < assessment.scenarios.length - 1)
      setActiveScenarioId(assessment.scenarios[activeScenarioIndex + 1].id);
  };
  const finish = async () => {
    if (isSubmitting) return;
    
    if (!user?.id) {
      console.error('User not authenticated');
      return;
    }

    if (assessment.maxAttempts && currentAttempts >= assessment.maxAttempts) {
      setShowMaxAttemptsModal(true);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
    const score = metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems).totalScore;
    console.log("score", score);
    const itemsFound = metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems).itemsFound;
    const totalItemsAll = totalItems;
    const questionsCorrect = metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems).questionsCorrect;
    const questionsIncorrect = metrics.getAssessmentSnapshot(assessment, activeScenarioId, totalItems).questionsIncorrect;

      // Calculate actual time elapsed since assessment started
      const timeElapsed = Math.floor((Date.now() - assessmentStartTime) / 1000);

    const result: AssessmentResult = {
      id: crypto.randomUUID(),
      assessmentId: assessment.id,
        studentId: user?.id || "unknown",
        score,
        status: score >= assessment.passingScore ? "completed" : "failed",
        completedAt: new Date().toISOString(),
        completedDuration: timeElapsed,
        questionsCorrect,
        questionsIncorrect,
        itemsFound,
        totalItems: totalItemsAll,
        attempts: currentAttempts + 1,
      };

      // First, try to get existing result or create a new one
      let assessmentResultId = null;
      
      // Check if there's an existing result
      const existingResultsResponse = await fetch(`/api/assessment-results?studentId=${user?.id}&assessmentId=${assessment.id}`, {
        headers: {
          'x-user-id': user?.id || '',
          'x-user-role': 'student'
        }
      });
      
      if (existingResultsResponse.ok) {
        const existingResults = await existingResultsResponse.json();
        const existingResult = existingResults.find((r: any) => r.assessmentId === assessment.id);
        
        if (existingResult) {
          assessmentResultId = existingResult.id;
        }
      }
      
      // If no existing result, create one
      if (!assessmentResultId) {
        const createResponse = await fetch('/api/assessment-results', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': user?.id || '',
            'x-user-role': 'student'
          },
          body: JSON.stringify({
            assessmentId: assessment.id,
            status: 'in_progress'
          })
        });
        
        if (createResponse.ok) {
          const createdResult = await createResponse.json();
          assessmentResultId = createdResult.id;
        }
      }
      
      // Update the result with actual data
      const response = await fetch(`/api/assessment-results/${assessmentResultId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id || '',
          'x-user-role': 'student'
        },
        body: JSON.stringify({
          status: 'completed',
          score: result.score,
          questionsCorrect: result.questionsCorrect,
          questionsIncorrect: result.questionsIncorrect,
          itemsFound: result.itemsFound,
          totalItems: result.totalItems,
          completedAt: result.completedAt,
          completedDuration: result.completedDuration,
          attempts: result.attempts
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save assessment result');
      }

      const savedResult = await response.json();
      
      // Submit all student responses
      const studentResponses = metrics.getStudentResponses();
      console.log('Submitting student responses:', studentResponses);
      
      for (const studentResponse of studentResponses) {
        try {
          const responseResponse = await fetch(`/api/assessment-results/${assessmentResultId}/responses`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-id': user?.id || '',
              'x-user-role': 'student'
            },
            body: JSON.stringify({
              hotspotId: studentResponse.hotspotId,
              choiceId: studentResponse.choiceId,
              responseTime: studentResponse.responseTime
            })
          });
          
          if (!responseResponse.ok) {
            console.error('Failed to submit response for hotspot:', studentResponse.hotspotId);
          }
        } catch (error) {
          console.error('Error submitting response for hotspot:', studentResponse.hotspotId, error);
        }
      }
      
      // Store in session storage as backup
      try {
        sessionStorage.setItem("lastAssessmentResult", JSON.stringify(savedResult));
      } catch {}

      // Set the result and show score modal
      setAssessmentResult(savedResult);
      setShowScoreModal(true);

      // Stop all timers
      assessment.scenarios.forEach(scenario => {
        metrics.setTimerEnd(scenario.id, Date.now());
      });

    } catch (error) {
      console.error('Error finishing assessment:', error);
    
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScoreModalClose = () => {
    setShowScoreModal(false);
    setAssessmentResult(null);
  };

  const handleRepeat = () => {
    if (assessment.maxAttempts && currentAttempts >= assessment.maxAttempts) {
      setShowMaxAttemptsModal(true);
      return;
    }

    // Reset assessment state using the proper method
    metrics.resetAssessment();
    
    // Reset to first scenario
    setActiveScenarioId(assessment.scenarios[0].id);
    setShowScoreModal(false);
    setAssessmentResult(null);
    
    // Reset the start time for the new attempt
    setAssessmentStartTime(Date.now());
  };

  const handleDownload = () => {
    if (!assessmentResult) return;
    
    // Create CSV data
    const csvData = [
      ['Assessment ID', 'Student ID', 'Score', 'Status', 'Completed At', 'Duration', 'Questions Correct', 'Questions Incorrect', 'Items Found', 'Total Items', 'Attempt'],
      [
        assessmentResult.assessmentId,
        assessmentResult.studentId,
        assessmentResult.score.toString(),
        assessmentResult.status,
        assessmentResult.completedAt || '',
        assessmentResult.completedDuration?.toString() || '',
        assessmentResult.questionsCorrect.toString(),
        assessmentResult.questionsIncorrect.toString(),
        assessmentResult.itemsFound.toString(),
        assessmentResult.totalItems.toString(),
        assessmentResult.attempts.toString()
      ]
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment-result-${assessmentResult.id}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleViewResult = () => {
    if (!assessmentResult) return;
    
    // Navigate to the assessment result page
    window.location.href = `/student/assessments/${assessmentResult.assessmentId}/results`;
  };

  if (showMaxAttemptsModal) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
          <h2 className="text-xl font-semibold text-red-600 mb-4">Maximum Attempts Reached</h2>
          <p className="text-gray-600 mb-4">
            You have reached the maximum number of attempts ({assessment.maxAttempts}) for this assessment.
          </p>
          <button
            onClick={() => window.location.href = '/student/assessments'}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            Return to Assessments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl p-4 space-y-4">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{assessment.title}</h1>
          <ScenarioSelector
            scenarios={assessment.scenarios}
            activeId={activeScenarioId}
            onChange={setActiveScenarioId}
          />
        </header>

        <ScenarioHeader assessment={assessment} activeScenarioId={activeScenario.id} />

        <div className="">
          <div className="lg:col-span-9">
            <SceneViewer key={activeScenario.id} scenario={activeScenario} />
            {/* Navigation controls under the scene */}
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={goPrev}
                  disabled={activeScenarioIndex === 0}
                  className="rounded-lg border px-3 py-1 text-sm disabled:opacity-50"
                >
                  ← Previous Scene
                </button>
                <span className="text-sm text-gray-600">
                  Scene {activeScenarioIndex + 1} of {assessment.scenarios.length}
                </span>
                {activeScenarioIndex < assessment.scenarios.length - 1 ? (
                  <button onClick={goNext} className="rounded-lg border px-3 py-1 text-sm bg-blue-600 text-white">
                    Next Scene →
                  </button>
                ) : (
                  <button 
                    onClick={finish} 
                    disabled={isSubmitting}
                    className="rounded-lg border px-3 py-1 text-sm bg-green-600 text-white disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Finish Assessment'}
                  </button>
                )}
              </div>
            </div>
          </div>
          {/* <div className="lg:col-span-3">
            <HotspotListPanel scenario={activeScenario} />
          </div> */}
        </div>
      </div>
      
      {/* Score Modal */}
      {showScoreModal && assessmentResult && (
        <ScoreModal
          onClose={handleScoreModalClose}
          onRepeat={handleRepeat}
          onDownload={handleDownload}
          onViewResult={handleViewResult}
          completedScenes={assessment.scenarios.length}
          totalScenes={assessment.scenarios.length}
          itemsFound={assessmentResult.itemsFound}
          totalItems={assessmentResult.totalItems}
          questionsCorrect={assessmentResult.questionsCorrect}
          questionsIncorrect={assessmentResult.questionsIncorrect}
          totalScore={assessmentResult.score}
          timeElapsed={assessmentResult.completedDuration || 0}
          assessmentResultId={assessmentResult.id}
        />
      )}
    </div>
  );
}

// ✅ Existing tests + more test cases (runtime, non-breaking)
(function runTests() {
  // store tests
  const sid = "__test_scenario";
  metrics.setTimerEnd(sid, Date.now() + 5000);
  metrics.markFound(sid, { id: "hA", points: 2 });
  // mark question once, ensure one-way lock
  metrics.markQuestion(sid, "hQ", true, 3);
  const before = metrics.getHotspotStatus(sid, "hQ");
  metrics.markQuestion(sid, "hQ", false, 3); // should be ignored due to lock
  const after = metrics.getHotspotStatus(sid, "hQ");
  console.assert(before?.answered && after?.answered, "answered should remain true");
  const snap = metrics.getSnapshot(sid, 2);
  console.assert(snap.itemsFound === 1, "itemsFound should be 1");
  console.assert(snap.sceneScore >= 5, "sceneScore should include points (2+3)");
  // util tests
  console.assert(Math.abs(degToRad(180) - Math.PI) < 1e-9, "degToRad 180° ≈ π");
  console.assert(formatMMSS(65) === "1:05", "formatMMSS 65s = 1:05");
  console.assert(formatMMSS(0) === "0:00", "formatMMSS 0s = 0:00");
  const snap2 = metrics.getSnapshot(sid, 2);
  console.assert(snap2.remainingSeconds >= 0, "remainingSeconds must be non-negative");
})();
