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

  return (
    <div className="flex items-center space-x-2" data-testid="survey-timer">
      <Clock className={`w-4 h-4 ${getTimerColor()}`} />
      <span className={`font-mono font-medium ${getTimerColor()}`} data-testid="timer-display">
        {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
      </span>
    </div>
  )
}
