import React, { useState, useEffect } from 'react'
import { Head, usePage, router } from '@inertiajs/react'
import { Card, CardContent } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { ProgressBar } from "@/Components/survey/ProgressBar"
import { SurveyTimer } from "@/Components/survey/SurveyTimer"
import { QuestionRenderer } from "@/Components/survey/QuestionRenderer"
import { TimeWarningModal } from "@/Components/survey/TimeWarningModal"
import { CompletionModal } from "@/Components/survey/CompletionModal"
import { ChevronLeft, ChevronRight, Save, User } from "lucide-react"

interface Question {
  id: number
  title: string
  type: string
  options: string[] | null
  required: boolean
  order: number
}

interface Survey {
  id: number
  title: string
  description?: string
  timeLimit: number
  isActive: boolean
  questions: Question[]
}

interface Response {
  id: number
  userId: number
  surveyId: number
  startedAt: string
  completedAt?: string
  isCompleted: boolean
  timeSpent?: number
}


interface SurveyPageProps {
  survey: Survey
  existingResponse?: Response
  user: {
    id: number
    email?: string
  }
}

export default function Survey() {
  const { survey, existingResponse, user } = usePage().props as SurveyPageProps
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({})
  const [responseId, setResponseId] = useState<number | null>(existingResponse?.id || null)
  const [startTime, setStartTime] = useState<Date>(() => {
    if (existingResponse?.startedAt) {
      const date = new Date(existingResponse.startedAt)
      return isNaN(date.getTime()) ? new Date() : date
    }
    return new Date()
  })
  const [timeSpent, setTimeSpent] = useState<number>(0)
  const [isTimeWarningOpen, setIsTimeWarningOpen] = useState(false)
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCompleted, setIsCompleted] = useState(existingResponse?.isCompleted || false)
  const [autoSaveInterval, setAutoSaveInterval] = useState<ReturnType<typeof setInterval> | null>(null)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  const sortedQuestions = [...survey.questions].sort((a, b) => a.order - b.order)
  const currentQuestion = sortedQuestions[currentQuestionIndex]

  useEffect(() => {
    // 既存のレスポンスが完了済みの場合は何もしない
    if (existingResponse?.isCompleted) {
      setIsCompleted(true)
      setIsCompletionModalOpen(true)
      return
    }
    
    if (!responseId && !existingResponse) {
      startSurvey()
    }
  }, [responseId, existingResponse])

  useEffect(() => {
    if (responseId && !isCompleted) {
      const interval = setInterval(() => {
        saveAnswers()
      }, 30000) // Auto-save every 30 seconds
      
      setAutoSaveInterval(interval)
      
      return () => {
        if (interval) clearInterval(interval)
      }
    }
  }, [responseId, answers, isCompleted])

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent((prev: number) => prev + 1)
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  const startSurvey = async () => {
    if (process.env.NODE_ENV === 'development') {
      console.log('startSurvey called')
    }
    
    try {
      const response = await fetch(`/survey/${survey.id}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin'
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      setResponseId(data.id)
      setStartTime(() => {
        const date = new Date(data.started_at)
        return isNaN(date.getTime()) ? new Date() : date
      })
    } catch (error: any) {
      console.error('Failed to start survey:', error)
      if (error.message.includes('419')) {
        alert('セッションがタイムアウトしました。ページを更新してください。')
      } else {
        alert('アンケートを開始できませんでした')
      }
    }
  }

  const saveAnswers = async () => {
    if (!responseId || isCompleted) return
    
    console.log('Saving answers:', {
      responseId,
      answers,
      timeSpent
    })
    
    try {
      const answersArray = Object.entries(answers).map(([questionId, value]) => ({
        question_id: parseInt(questionId),
        value
      }))
      
      console.log('Sending to server:', {
        url: `/survey/${survey.id}/save`,
        data: {
          answers: answersArray,
          time_spent: timeSpent
        }
      })
      
      const response = await fetch(`/survey/${survey.id}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          answers: answersArray,
          time_spent: timeSpent
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      console.log('Save response:', data)
      setLastSaved(new Date())
    } catch (error: any) {
      console.error('Failed to save answers:', error)
      // 自動保存のエラーはユーザーに通知しない（UXを妨げないため）
    }
  }

  const completeSurvey = async () => {
    if (!responseId) {
      alert('エラー: アンケートが開始されていません')
      return
    }
    
    console.log('Completing survey:', {
      responseId,
      answers,
      timeSpent
    })
    
    setIsSubmitting(true)
    
    try {
      const answersArray = Object.entries(answers).map(([questionId, value]) => ({
        question_id: parseInt(questionId),
        value
      }))
      
      console.log('Sending complete request:', {
        url: `/survey/${survey.id}/complete`,
        data: {
          answers: answersArray,
          time_spent: timeSpent
        }
      })
      
      const response = await fetch(`/survey/${survey.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          answers: answersArray,
          time_spent: timeSpent
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Complete response:', data)
      
      setIsCompleted(true)
      setIsCompletionModalOpen(true)
      
      if (autoSaveInterval) {
        clearInterval(autoSaveInterval)
      }
    } catch (error: any) {
      console.error('Failed to complete survey:', error)
      if (error.response?.status === 422) {
        const errorData = error.response.data
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat().join('\n')
          alert(`入力内容に問題があります:\n${validationErrors}`)
          return
        }
      }
      alert('アンケートを完了できませんでした')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAnswerChange = (value: string | string[]) => {
    setAnswers((prev: Record<number, string | string[]>) => ({
      ...prev,
      [currentQuestion.id]: value
    }))
  }

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev: number) => prev - 1)
    }
  }

  const handleNextQuestion = async () => {
    await saveAnswers()
    
    if (currentQuestionIndex < sortedQuestions.length - 1) {
      setCurrentQuestionIndex((prev: number) => prev + 1)
    }
  }

  const handleTimeWarning = () => {
    setIsTimeWarningOpen(true)
  }

  const handleTimeUp = () => {
    completeSurvey()
  }

  const isLastQuestion = currentQuestionIndex === sortedQuestions.length - 1
  const isFirstQuestion = currentQuestionIndex === 0
  
  const currentAnswer = answers[currentQuestion?.id] || ''
  const isCurrentQuestionAnswered = currentQuestion?.required 
    ? Array.isArray(currentAnswer) 
      ? currentAnswer.length > 0 
      : !!currentAnswer
    : true

  return (
    <>
      <Head title={`${survey.title} - アンケート`} />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clipboard-list text-white text-sm"></i>
                </div>
                <h1 className="text-xl font-semibold text-slate-800" data-testid="title-survey">
                  {survey.title}
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <SurveyTimer 
                  timeLimit={survey.timeLimit} 
                  startTime={startTime}
                  onTimeWarning={handleTimeWarning}
                  onTimeUp={handleTimeUp}
                />
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="text-sm text-slate-600" data-testid="text-username">
                    {user?.email || "ユーザー"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="mb-6">
            <ProgressBar 
              currentQuestion={currentQuestionIndex + 1} 
              totalQuestions={sortedQuestions.length} 
            />
          </div>

          <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
            <CardContent className="p-8">
              {currentQuestion && (
                <QuestionRenderer
                  question={currentQuestion}
                  questionNumber={currentQuestionIndex + 1}
                  value={answers[currentQuestion.id] || ''}
                  onChange={handleAnswerChange}
                />
              )}

              {lastSaved && (
                <div className="flex items-center justify-center mb-8">
                  <div className="flex items-center space-x-2 text-sm text-slate-500">
                    <Save className="w-4 h-4 text-green-500" />
                    <span data-testid="text-auto-save">
                      自動保存済み ({lastSaved.toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit'})})
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-8 border-t border-slate-200">
                <Button
                  variant="outline"
                  onClick={handlePrevQuestion}
                  disabled={isFirstQuestion}
                  data-testid="button-prev-question"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  前へ
                </Button>

                <div className="flex items-center space-x-4">
                  {isLastQuestion ? (
                    <Button
                      onClick={completeSurvey}
                      disabled={!isCurrentQuestionAnswered || isSubmitting}
                      data-testid="button-complete"
                    >
                      {isSubmitting ? '送信中...' : '完了'}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNextQuestion}
                      disabled={!isCurrentQuestionAnswered}
                      data-testid="button-next-question"
                    >
                      次へ
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

        </main>

        <TimeWarningModal 
          isOpen={isTimeWarningOpen} 
          onClose={() => setIsTimeWarningOpen(false)} 
        />
        
        <CompletionModal 
          isOpen={isCompletionModalOpen} 
        />
      </div>
    </>
  )
}
