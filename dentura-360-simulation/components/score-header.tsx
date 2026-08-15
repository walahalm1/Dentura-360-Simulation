"use client"

import { useEffect } from "react"
// import { useAppDispatch } from "@/store/hooks"
// import { updateTime } from "@/store/simulationSlice"

interface ScoreHeaderProps {
  sceneScore: number
  totalScore: number
  timeElapsed: number
  itemsFound: number
  totalItems: number
  questionsCorrect: number
  questionsIncorrect: number
  totalQuestions: number
  isTimerRunning: boolean
  maxSceneScore: number
  maxTotalScore: number
}

export function ScoreHeader({
  sceneScore,
  totalScore,
  timeElapsed,
  itemsFound,
  totalItems,
  questionsCorrect,
  questionsIncorrect,
  totalQuestions,
  isTimerRunning,
  maxSceneScore,
  maxTotalScore,
}: ScoreHeaderProps) {
  // const dispatch = useAppDispatch()

  // Timer logic would be handled by parent component now
  // useEffect(() => {
  //   if (!isTimerRunning) return

  //   const interval = setInterval(() => {
  //     // Parent component would handle time updates
  //     console.log('Timer tick:', timeElapsed + 1)
  //   }, 1000)

  //   return () => clearInterval(interval)
  // }, [timeElapsed, isTimerRunning])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="bg-black/80 text-white p-4 flex justify-between items-center">
      <div className="flex items-center gap-8">
        <div>
          <span className="text-cyan-400 text-sm">Scene Score:</span>
          <div className="text-2xl font-bold text-white">{sceneScore}/{maxSceneScore}</div>
        </div>
        <div>
          <span className="text-cyan-400 text-sm">Items Found:</span>
          <div className="text-2xl font-bold text-white">{itemsFound}/{totalItems}</div>
        </div>
        <div>
          <span className="text-cyan-400 text-sm">Questions:</span>
          <div className="text-lg font-bold text-white">
            <span className="text-green-400">Correct: {questionsCorrect}</span>
            <span className="text-red-400 ml-2">Incorrect: {questionsIncorrect}</span>
            <span className="text-gray-400 ml-2">Total: {totalQuestions}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="text-right">
          <span className="text-cyan-400 text-sm">TOTAL SCORE:</span>
          <div className="text-2xl font-bold text-white">{totalScore}/{maxTotalScore}</div>
        </div>
        <div className="text-right">
          <span className="text-cyan-400 text-sm">Time:</span>
          <div className="text-2xl font-bold text-white">{formatTime(timeElapsed)}</div>
        </div>
      </div>
    </div>
  )
}
