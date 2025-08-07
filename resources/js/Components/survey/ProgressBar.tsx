import React from "react"
import { Progress } from "@/Components/ui/progress"

interface ProgressBarProps {
  currentQuestion: number
  totalQuestions: number
}

export function ProgressBar({ currentQuestion, totalQuestions }: ProgressBarProps) {
  const progress = Math.round((currentQuestion / totalQuestions) * 100)

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span data-testid="text-progress-percentage">{progress}% 完了</span>
        <span data-testid="text-progress-count">
          {currentQuestion} / {totalQuestions}
        </span>
      </div>
      <Progress value={progress} max={100} data-testid="progress-bar" />
    </div>
  )
}
