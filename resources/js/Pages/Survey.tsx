import React, { useState, useEffect, useCallback } from 'react'
import { Head, usePage, router } from '@inertiajs/react'
import { Card, CardContent } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { ProgressBar } from "@/Components/survey/ProgressBar"
import { SurveyTimer } from "@/Components/survey/SurveyTimer"
import { QuestionRenderer } from "@/Components/survey/QuestionRenderer"
import { TimeWarningModal } from "@/Components/survey/TimeWarningModal"
import { CompletionModal } from "@/Components/survey/CompletionModal"
import { ArrowLeft, ArrowRight, Save, CheckCircle } from "lucide-react"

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

interface Answer {
  questionId: number
  value: string | string[]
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
  const [startTime, setStartTime] = useState<Date>(existingResponse ? new Date(existingResponse.startedAt) : new Date())
  const [timeSpent, setTimeSpent] = useState<number>(0)
  const [isTimeWarningOpen, setIsTimeWarningOpen] = useState(false)
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [autoSaveInterval, setAutoSaveInterval] = useState<NodeJS.Timeout | null>(null)

  const sortedQuestions = [...survey.questions].sort((a, b) => a.order - b.order)
  const currentQuestion = sortedQuestions[currentQuestionIndex]

  useEffect(() => {
    if (!responseId && !existingResponse) {
      startSurvey()
    }
  }, [responseId, existingResponse])

  useEffect(() => {
    if (responseId) {
      const interval = setInterval(() => {
        saveAnswers()
      }, 30000) // Auto-save every 30 seconds
      
      setAutoSaveInterval(interval)
      
      return () => {
        if (interval) clearInterval(interval)
      }
    }
  }, [responseId, answers])

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1)
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  const startSurvey = async () => {
    console.log('startSurvey called')
    
    try {
      const response = await fetch(`/survey/${survey.id}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      })
      
      console.log('Start survey response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Start survey failed:', response.status, errorText)
        alert(`アンケート開始エラー: ${response.status}`)
        return
      }
      
      const data = await response.json()
      console.log('Survey started successfully:', data)
      setResponseId(data.id)
      setStartTime(new Date(data.started_at))
    } catch (error) {
      console.error('Failed to start survey:', error)
      alert(`アンケート開始エラー: ${error.message}`)
    }
  }

  const saveAnswers = async () => {
    if (!responseId) return
    
    setIsSaving(true)
    
    try {
      const answersArray = Object.entries(answers).map(([questionId, value]) => ({
        question_id: parseInt(questionId),
        value
      }))
      
      await fetch(`/survey/${survey.id}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          answers: answersArray,
          time_spent: timeSpent
        })
      })
    } catch (error) {
      console.error('Failed to save answers:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const completeSurvey = async () => {
    console.log('completeSurvey called', { responseId, answersCount: Object.keys(answers).length })
    
    if (!responseId) {
      console.error('No responseId available')
      alert('エラー: アンケートが開始されていません')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const answersArray = Object.entries(answers).map(([questionId, value]) => ({
        question_id: parseInt(questionId),
        value
      }))
      
      console.log('Sending completion request', { answersArray, time_spent: timeSpent })
      
      const response = await fetch(`/survey/${survey.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          answers: answersArray,
          time_spent: timeSpent
        })
      })
      
      console.log('Response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
        alert(`エラーが発生しました: ${response.status} - ${errorText.substring(0, 100)}`)
        return
      }
      
      const result = await response.json()
      console.log('Completion successful:', result)
      
      setIsCompletionModalOpen(true)
      
      if (autoSaveInterval) {
        clearInterval(autoSaveInterval)
      }
    } catch (error) {
      console.error('Failed to complete survey:', error)
      alert(`エラーが発生しました: ${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAnswerChange = (value: string | string[]) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: value
    }))
  }

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleNextQuestion = async () => {
    await saveAnswers()
    
    if (currentQuestionIndex < sortedQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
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
              <h1 className="text-xl font-semibold text-slate-800" data-testid="title-survey">
                {survey.title}
              </h1>
              <SurveyTimer 
                timeLimit={survey.timeLimit} 
                startTime={startTime}
                onTimeWarning={handleTimeWarning}
                onTimeUp={handleTimeUp}
              />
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

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-medium mb-1" data-testid={`question-title-${currentQuestion?.id}`}>
                  質問 {currentQuestionIndex + 1}
                </h2>
                {currentQuestion && (
                  <QuestionRenderer
                    question={currentQuestion}
                    value={answers[currentQuestion.id] || ''}
                    onChange={handleAnswerChange}
                  />
                )}
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevQuestion}
                  disabled={isFirstQuestion}
                  data-testid="button-prev-question"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  前の質問
                </Button>
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={saveAnswers}
                    disabled={isSaving}
                    data-testid="button-save"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? '保存中...' : '保存'}
                  </Button>
                  
                  {isLastQuestion ? (
                    <Button
                      onClick={completeSurvey}
                      disabled={!isCurrentQuestionAnswered || isSubmitting}
                      data-testid="button-complete"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {isSubmitting ? '送信中...' : 'アンケートを完了'}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNextQuestion}
                      disabled={!isCurrentQuestionAnswered}
                      data-testid="button-next-question"
                    >
                      次の質問
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <i className="fas fa-info-circle text-blue-600"></i>
              <h3 className="font-semibold text-blue-800">ご注意</h3>
            </div>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• 回答は自動的に保存されますが、完了ボタンを押すまで提出されません</li>
              <li>• 必須の質問には必ず回答してください</li>
              <li>• 制限時間内に完了しない場合、その時点までの回答が自動的に提出されます</li>
            </ul>
          </div>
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
