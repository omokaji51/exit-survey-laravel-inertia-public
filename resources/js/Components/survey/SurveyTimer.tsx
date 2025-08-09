import React, { useState, useEffect } from "react"
import { Clock } from "lucide-react"

interface SurveyTimerProps {
  timeLimit: number // in minutes
  startTime: Date
  onTimeWarning: () => void
  onTimeUp: () => void
  isPaused?: boolean
}

export function SurveyTimer({
  timeLimit,
  startTime,
  onTimeWarning,
  onTimeUp,
  isPaused = false
}: SurveyTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(() => {
    const limit = Number(timeLimit) || 30 // Default to 30 minutes if timeLimit is invalid
    return limit * 60
  })
  const [isWarningTriggered, setIsWarningTriggered] = useState<boolean>(false)

  useEffect(() => {
    if (isPaused) return

    const calculateTimeRemaining = () => {
      const now = new Date()
      const elapsedSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000)
      const limit = Number(timeLimit) || 30 // Default to 30 minutes if timeLimit is invalid
      const remainingSeconds = Math.max(0, limit * 60 - elapsedSeconds)
      
      setTimeRemaining(remainingSeconds)
      
      if (remainingSeconds <= 300 && remainingSeconds > 0 && !isWarningTriggered) {
        onTimeWarning()
        setIsWarningTriggered(true)
      }
      
      if (remainingSeconds <= 0) {
        onTimeUp()
        clearInterval(timerId)
      }
    }

    calculateTimeRemaining()
    const timerId = setInterval(calculateTimeRemaining, 1000)
    
    return () => clearInterval(timerId)
  }, [timeLimit, startTime, onTimeWarning, onTimeUp, isWarningTriggered, isPaused])

  const safeTimeRemaining = Number.isFinite(timeRemaining) ? timeRemaining : 0
  const minutes = Math.floor(safeTimeRemaining / 60)
  const seconds = safeTimeRemaining % 60

  const getTimerColor = () => {
    if (safeTimeRemaining <= 300) return "text-red-600" // Less than 5 minutes
    if (safeTimeRemaining <= 600) return "text-amber-500" // Less than 10 minutes
    return "text-slate-600"
  }

  const getProgressPercentage = () => {
    const limit = Number(timeLimit) || 30
    const totalSeconds = limit * 60
    const elapsedSeconds = totalSeconds - safeTimeRemaining
    return Math.min(100, Math.max(0, (elapsedSeconds / totalSeconds) * 100))
  }

  const getProgressBarColor = () => {
    if (safeTimeRemaining <= 300) return "bg-red-500" // Less than 5 minutes - red
    if (safeTimeRemaining <= 600) return "bg-amber-500" // Less than 10 minutes - amber
    return "bg-blue-500" // Normal - blue
  }

  const getBackgroundColor = () => {
    if (safeTimeRemaining <= 300) return "bg-red-50 border-red-200" // Less than 5 minutes
    if (safeTimeRemaining <= 600) return "bg-amber-50 border-amber-200" // Less than 10 minutes
    return "bg-orange-50 border-orange-200" // Normal - light orange
  }

  return (
    <div className={`p-3 rounded-lg border space-y-2 ${getBackgroundColor()}`} data-testid="survey-timer">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Clock className={`w-4 h-4 ${getTimerColor()}`} />
          <span className={`text-sm font-medium ${getTimerColor()}`}>
            残り時間
          </span>
        </div>
        <span className={`font-mono font-bold ${getTimerColor()}`} data-testid="timer-display">
          {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor()}`}
          style={{ width: `${getProgressPercentage()}%` }}
        ></div>
      </div>
      
      <div className="flex justify-between text-xs text-slate-500">
        <span>経過時間</span>
        <span>{Math.round(getProgressPercentage())}%</span>
      </div>
    </div>
  )
}
