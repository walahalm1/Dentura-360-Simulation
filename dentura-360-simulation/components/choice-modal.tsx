"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { X, Biohazard, Check } from "lucide-react"
import type { Hotspot } from "@/types/scenario"

interface ChoiceModalProps {
  hotspot: Hotspot
  onChoiceSelect: (choice: { id: string; text: string; correct: boolean; explanation?: string }) => void
  onClose: () => void
  isAnswered?: boolean
  selectedChoiceId?: string | null
}

export function ChoiceModal({
  hotspot,
  onChoiceSelect,
  onClose,
  isAnswered = false,
  selectedChoiceId = null,
}: ChoiceModalProps) {
  // Debug logging to check hotspot data
  console.log("ChoiceModal received hotspot:", hotspot);
  console.log("ChoiceModal pictureUrl:", hotspot.pictureUrl);

  const handleChoiceClick = (choice: { id: string; text: string; correct: boolean; explanation?: string }) => {
    if (isAnswered) return // Prevent selection if already answered

    onChoiceSelect(choice)
  }

  const getChoiceButtonClass = (choice: { id: string; text: string; correct: boolean; explanation?: string }) => {
    if (!isAnswered) {
      return "w-full text-left justify-start p-4 h-auto border-2 border-gray-300 bg-white hover:border-cyan-500 hover:bg-cyan-50 transition-colors"
    }

    if (choice.correct) {
      return "w-full text-left justify-start p-4 h-auto border-2 border-green-500 bg-green-50 text-green-800"
    } else if (choice.id === selectedChoiceId) {
      return "w-full text-left justify-start p-4 h-auto border-2 border-red-500 bg-red-50 text-red-800"
    } else {
      return "w-full text-left justify-start p-4 h-auto border-2 border-gray-300 bg-gray-50 text-gray-500"
    }
  }

  const getChoiceIcon = (choice: { id: string; text: string; correct: boolean; explanation?: string }) => {
    if (!isAnswered) {
      return (
        <span className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-3 font-bold">
          {choice.id}
        </span>
      )
    }

    if (choice.correct) {
      return (
        <span className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3 text-white">
          <Check className="w-4 h-4" />
        </span>
      )
    } else if (choice.id === selectedChoiceId) {
      return (
        <span className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3 text-white">
          <X className="w-4 h-4" />
        </span>
      )
    } else {
      return (
        <span className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3 font-bold text-gray-500">
          {choice.id}
        </span>
      )
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-6xl bg-white p-0 border-0" 
        showCloseButton={false}
      >
        {/* Custom Header */}
        <div className="flex flex-row items-start justify-between border-b border-gray-200 pb-6 px-8 pt-8">
          <div className="flex items-start gap-4 flex-1 pr-4">
            <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Biohazard className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold text-black">{hotspot.title}</DialogTitle>
              <p className="text-cyan-500 font-semibold text-lg mt-1">{hotspot.content}</p>
            </div>
          </div>
          <Button 
            onClick={onClose} 
            variant="ghost" 
            size="sm" 
            className="w-8 h-8 bg-white hover:bg-gray-100 text-gray-600 p-0 rounded-full border border-gray-200 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Modal Body */}
        <div className="px-8 py-8">
        

          <div className="flex gap-8 items-start">
            {/* Patient image */}
            <div className="flex-shrink-0">
              <div className="w-80 h-60 bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={hotspot.pictureUrl || "/elderly-patient-medical-simulation.jpg"}
                  alt={hotspot.pictureUrl ? hotspot.title : "Patient simulation"}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Choices */}
            <div className="flex-1">
              <div className="mb-8">
                <h3 className="font-bold text-lg text-black mb-3">
                  CHOOSE An answer to the question:
                </h3>
               
              </div>

              <div className="space-y-4">
                {hotspot.choices?.map((choice) => (
                  <Button
                    key={choice.id}
                    onClick={() => handleChoiceClick(choice)}
                    variant="outline"
                    className={`${getChoiceButtonClass(choice)} min-h-[70px]`}
                    disabled={isAnswered}
                  >
                    <div className="flex items-center w-full">
                      {/* {getChoiceIcon(choice)} */}
                      <span className="text-left flex-1 text-base">{choice.text}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
