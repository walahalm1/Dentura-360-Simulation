"use client"

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import { useAppSelector } from "@/store/hooks"
import { 
  CheckCircle2, 
  Target, 
  FileQuestion, 
  Trophy, 
  Clock, 
  Download, 
  Eye, 
  RotateCcw,
  Star,
  Sparkles
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"

interface ScoreModalProps {
  onClose: () => void
  onRepeat: () => void
  onDownload: () => void
  onViewResult: () => void
  completedScenes: number
  totalScenes: number
  itemsFound: number
  totalItems: number
  questionsCorrect: number
  questionsIncorrect: number
  totalScore: number
  timeElapsed: number
  assessmentResultId?: string
}

export function ScoreModal({ 
  onClose, 
  onRepeat,
  onDownload,
  onViewResult,
  completedScenes, 
  totalScenes, 
  itemsFound, 
  totalItems, 
  questionsCorrect, 
  questionsIncorrect, 
  totalScore, 
  timeElapsed,
  assessmentResultId
}: ScoreModalProps) {
  const router = useRouter()
  const { user } = useAppSelector((state) => state.auth)
  const [rating, setRating] = useState<number>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [note, setNote] = useState<string>("")
  const [isSubmittingRating, setIsSubmittingRating] = useState(false)
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [isLoadingRating, setIsLoadingRating] = useState(false)
  
  // Load existing rating
  useEffect(() => {
    if (assessmentResultId && user?.id) {
      setIsLoadingRating(true)
      apiClient.assessmentRatings.getRating(assessmentResultId)
        .then((existingRating: any) => {
          if (existingRating && existingRating.rating) {
            setRating(existingRating.rating)
            setNote(existingRating.note || "")
            setRatingSubmitted(true)
          }
        })
        .catch((error: unknown) => {
          console.error('Error loading rating:', error)
        })
        .finally(() => {
          setIsLoadingRating(false)
        })
    }
  }, [assessmentResultId, user?.id])
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleRatingSubmit = async () => {
    if (!assessmentResultId || !user?.id || ratingSubmitted || isSubmittingRating || rating === 0) return
    
    setIsSubmittingRating(true)
    
    try {
      await apiClient.assessmentRatings.submitRating(assessmentResultId, rating, note.trim() || null)
      setRatingSubmitted(true)
    } catch (error) {
      console.error('Error submitting rating:', error)
    } finally {
      setIsSubmittingRating(false)
    }
  }

  const handleRatingClick = (selectedRating: number) => {
    if (ratingSubmitted || isSubmittingRating) return
    setRating(selectedRating)
  }

  const handleClose = () => {
    onClose()
    router.push('/student/assessments')
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200"
    if (score >= 60) return "bg-yellow-50 border-yellow-200"
    return "bg-red-50 border-red-200"
  }

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-white p-0 overflow-y-auto">
        {/* Header with Gradient */}
        <div className="relative bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-600 text-white p-4 pb-6">
          <div className="absolute top-2 right-2">
            <Sparkles className="w-4 h-4 opacity-20" />
          </div>
          <div className="relative z-10 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full mb-2">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <DialogTitle className="text-2xl font-bold mb-1">Assessment Complete!</DialogTitle>
            <DialogDescription className="text-cyan-50 text-sm">
              Review your performance below
            </DialogDescription>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4">
          {/* Score Highlight */}
          <div className={`mb-4 p-4 rounded-lg border-2 ${getScoreBgColor(totalScore)} transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-0.5">Your Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(totalScore)}`}>
                  {totalScore}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600 mb-0.5">Time Taken</p>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <p className="text-lg font-semibold text-gray-800">{formatTime(timeElapsed)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {/* Completed Scenes */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-3 border border-blue-100">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <span className="text-xs font-medium text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">
                  Scenes
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {completedScenes}<span className="text-sm text-gray-500">/{totalScenes}</span>
                </p>
                <p className="text-xs text-gray-600">Completed</p>
              </div>
            </div>

            {/* Items Found */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-3 border border-purple-100">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-5 h-5 text-purple-600" />
                <span className="text-xs font-medium text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded-full">
                  Items
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {itemsFound}<span className="text-sm text-gray-500">/{totalItems}</span>
                </p>
                <p className="text-xs text-gray-600">Found</p>
              </div>
            </div>

            {/* Questions */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-3 border border-green-100">
              <div className="flex items-center justify-between mb-2">
                <FileQuestion className="w-5 h-5 text-green-600" />
                <span className="text-xs font-medium text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full">
                  Q&A
                </span>
                  </div>
                  <div>
                <p className="text-2xl font-bold text-gray-900">
                  {questionsCorrect}<span className="text-sm text-gray-500">/{questionsCorrect + questionsIncorrect}</span>
                </p>
                <p className="text-xs text-gray-600">
                  <span className="text-green-600 font-semibold">✓ {questionsCorrect}</span> / 
                  <span className="text-red-600 font-semibold"> ✗ {questionsIncorrect}</span>
                </p>
              </div>
            </div>

            {/* Overall Score */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg p-3 border border-amber-100">
              <div className="flex items-center justify-between mb-2">
                <Trophy className="w-5 h-5 text-amber-600" />
                <span className="text-xs font-medium text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full">
                  Score
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalScore}%</p>
                <p className="text-xs text-gray-600">Overall</p>
              </div>
            </div>
          </div>

          <Separator className="my-3" />

          {/* Rating Section */}
          {assessmentResultId && !isLoadingRating && (
            <div className="mb-4">
              <div className="bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 rounded-lg p-4 border-2 border-yellow-200">
                <div className="text-center mb-3">
                  <div className="inline-flex items-center gap-1.5 mb-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <p className="text-sm font-semibold text-gray-800">
                      {ratingSubmitted ? 'Thank you!' : 'Rate this assessment'}
                    </p>
                  </div>
                  {!ratingSubmitted && (
                    <p className="text-xs text-gray-600">Your feedback helps us improve</p>
                  )}
                </div>
                
                <div className="flex justify-center items-center gap-2 mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => !ratingSubmitted && !isSubmittingRating && setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      disabled={isSubmittingRating || ratingSubmitted}
                      className={`transition-all duration-200 ${
                        star <= (hoveredRating || rating)
                          ? 'scale-110 text-yellow-400'
                          : 'text-gray-300'
                      } ${
                        !ratingSubmitted && !isSubmittingRating
                          ? 'hover:scale-125 cursor-pointer active:scale-95'
                          : 'cursor-not-allowed'
                      }`}
                    >
                      <Star 
                        className={`w-8 h-8 ${
                          star <= (hoveredRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'fill-transparent'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {rating > 0 && (
                  <div className="text-center mb-3">
                    <p className="inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-full shadow-sm">
                      <span className="text-xs font-semibold text-gray-700">
                        {rating === 1 && 'Poor'}
                        {rating === 2 && 'Fair'}
                        {rating === 3 && 'Good'}
                        {rating === 4 && 'Very Good'}
                        {rating === 5 && 'Excellent'}
                      </span>
                      {ratingSubmitted && (
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                      )}
                    </p>
                  </div>
                )}

                {!ratingSubmitted && rating > 0 && (
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-medium text-gray-700 mb-1 block">
                        Add a note (optional)
                      </label>
                      <Textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Share your thoughts about this assessment..."
                        className="min-h-[80px] resize-none text-sm"
                        maxLength={1000}
                        disabled={isSubmittingRating}
                      />
                      <p className="text-xs text-gray-500 mt-1 text-right">
                        {note.length}/1000
                      </p>
                    </div>
                    <Button
                      onClick={handleRatingSubmit}
                      disabled={isSubmittingRating}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
                      size="sm"
                    >
                      {isSubmittingRating ? 'Submitting...' : 'Submit Rating'}
                    </Button>
                  </div>
                )}

                {ratingSubmitted && note && (
                  <div className="mt-3 p-3 bg-white rounded-lg border border-yellow-200">
                    <p className="text-xs font-medium text-gray-700 mb-1">Your note:</p>
                    <p className="text-xs text-gray-600 whitespace-pre-wrap">{note}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <Separator className="my-3" />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button 
              onClick={onDownload}
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-2 hover:bg-cyan-50 hover:border-cyan-300 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </Button>
            <Button 
              onClick={onViewResult}
              size="sm"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              View Details
            </Button>
            <Button 
              onClick={onRepeat}
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-2 hover:bg-cyan-50 hover:border-cyan-300 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Try Again
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
