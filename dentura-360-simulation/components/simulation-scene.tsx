"use client"

import { useState } from "react"
import { InteractionModal } from "./interaction-modal"
import { ChoiceModal } from "./choice-modal"
// import { useAppDispatch, useAppSelector } from "@/store/hooks"
// import { answerQuestion, findItem } from "@/store/simulationSlice"
import { Hotspot, Scenario } from "@/types/scenario"
import { SceneRenderer, HotspotManager, HotspotStyles } from "./360-viewer"



interface SimulationSceneProps {
  scene: Scenario
}

export function SimulationScene({ scene }: SimulationSceneProps) {
  // const dispatch = useAppDispatch()
  // const { answeredQuestions } = useAppSelector((state) => state.simulation)
  
  // Local state instead of Redux
  const [answeredQuestions, setAnsweredQuestions] = useState<any[]>([])
  const [foundItems, setFoundItems] = useState<any[]>([])
  
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null)
  const [modalType, setModalType] = useState<"info" | "choice" | null>(null)

  // Use the HotspotManager hook for hotspot-related logic
  const { isQuestionAnswered, isItemFound, handleHotspotClick } = HotspotManager({
    sceneId: scene.id,
    hotspots: scene.hotspots,
    onHotspotClick: (hotspot) => {
      setActiveHotspot(hotspot)
      setModalType(hotspot.type === "choice" ? "choice" : "info")
      
      // Track item found for info and interaction hotspots
      if (hotspot.type === "info" || hotspot.type === "interaction") {
        // Local state update instead of Redux dispatch
        setFoundItems(prev => [...prev, {
          sceneId: scene.id,
          hotspotId: hotspot.id,
          type: hotspot.type
        }])
      }
    },
  })

  const getSelectedChoice = (hotspotId: string) => {
    const answer = answeredQuestions.find((q) => q.sceneId === scene.id && q.hotspotId === hotspotId)
    return answer?.selectedChoiceId || null
  }

  const handleChoiceSelect = (choice: { id: string; text: string; correct: boolean }) => {
    if (activeHotspot && !isQuestionAnswered(activeHotspot.id)) {
      // Local state update instead of Redux dispatch
      setAnsweredQuestions(prev => [...prev, {
        sceneId: scene.id,
        hotspotId: activeHotspot.id,
        selectedChoiceId: choice.id,
        isCorrect: choice.correct,
        points: choice.correct ? 10 : 0, // Simple scoring
      }])
    }
    setModalType(null)
    setActiveHotspot(null)
  }

  const handleCloseModal = () => {
    setActiveHotspot(null)
    setModalType(null)
  }



  return (
    <>
      <SceneRenderer
        scene={scene}
        isItemFound={isItemFound}
        onHotspotClick={handleHotspotClick}
      />

      <HotspotStyles />

      {modalType === "info" && activeHotspot && (
        <InteractionModal hotspot={activeHotspot} onClose={handleCloseModal} />
      )}

      {modalType === "choice" && activeHotspot && (
        <ChoiceModal
          hotspot={activeHotspot}
          onChoiceSelect={handleChoiceSelect}
          onClose={handleCloseModal}
          isAnswered={isQuestionAnswered(activeHotspot.id)}
          selectedChoiceId={getSelectedChoice(activeHotspot.id)}
        />
      )}
    </>
  )
}
