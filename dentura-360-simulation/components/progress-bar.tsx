"use client"

interface ProgressBarProps {
  current: number
  total: number
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const progress = (current / total) * 100

  return (
    <div className="bg-black/80 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-white text-sm">Progress:</span>
        <span className="text-white text-sm">
          {current}/{total}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div className="bg-cyan-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
