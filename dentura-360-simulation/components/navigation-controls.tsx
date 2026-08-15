"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface NavigationControlsProps {
  onPrevious: () => void
  onNext: () => void
  onFinish: () => void // Added finish callback
  canGoPrevious: boolean
  canGoNext: boolean
  isLastScene: boolean
}

export function NavigationControls({
  onPrevious,
  onNext,
  onFinish,
  canGoPrevious,
  canGoNext,
  isLastScene,
}: NavigationControlsProps) {
  return (
    <>
      {/* Back button */}
      {canGoPrevious && (
        <Button
          onClick={onPrevious}
          className="absolute top-1/2 left-6 transform -translate-y-1/2 w-16 h-16 rounded-full bg-cyan-500/80 hover:bg-cyan-500 text-white border-2 border-cyan-400"
          size="lg"
        >
          <ArrowLeft className="w-8 h-8" />
        </Button>
      )}

      {/* Next/Finish button */}
      {isLastScene ? (
        <Button
          onClick={onFinish}
          className="absolute top-1/2 right-6 transform -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg font-semibold"
        >
          FINISH
        </Button>
      ) : (
        canGoNext && (
          <Button
            onClick={onNext}
            className="absolute top-1/2 right-6 transform -translate-y-1/2 bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-4 text-lg font-semibold"
          >
            NEXT SCENE
          </Button>
        )
      )}
    </>
  )
}
