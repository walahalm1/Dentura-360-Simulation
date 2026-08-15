"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import type { Hotspot } from "@/types/scenario"
import Image from "next/image"

interface InteractionModalProps {
  hotspot: Hotspot
  onClose: () => void
}

export function InteractionModal({ hotspot, onClose }: InteractionModalProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-bold text-center flex-1">{hotspot.title}</DialogTitle>
          <Button onClick={onClose} variant="ghost" size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white p-2">
            <X className="w-4 h-4" />
          </Button>
        </DialogHeader>

        <div className="p-6">
          <p className="text-gray-700 text-center leading-relaxed">{hotspot.content}</p>

          {hotspot.pictureUrl && (
            <div className="mt-4 relative w-full h-64">
              <Image
                src={hotspot.pictureUrl}
                alt={hotspot.title}
                fill
                className="object-contain rounded-lg"
              />
            </div>
          )}

          {hotspot.type === "interaction" && (
            <div className="mt-4 bg-gray-100 rounded-lg p-8 text-center">
              <div className="text-gray-500">Interactive content would be displayed here</div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
