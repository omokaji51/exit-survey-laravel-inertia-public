import React from 'react'
import { Head, Link, router } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { LogOut, ArrowLeft } from "lucide-react"

interface Answer {
  id: string
  value: string | null
  question: {
    id: string
    title: string
    type: string
    options: any | null
    order: number
  }
}

interface ResponseData {
  id: string
  user: {
    first_name: string
    last_name: string
    email: string
  }
  survey: {
    title: string
    description: string
  }
  is_completed: boolean
  completed_at: string | null
  created_at: string
  time_spent: number | null
  answers: Answer[]
}

interface ResponseDetailProps {
  response: ResponseData
}

export default function ResponseDetail({ response }: ResponseDetailProps) {
  const handleLogout = () => {
    router.post('/logout')
  }

  const handleDelete = () => {
    if (confirm('この回答を削除してもよろしいですか？')) {
      router.delete(`/admin/responses/${response.id}`, {
        onSuccess: () => {
          router.visit('/admin/responses')
        }
      })
    }
  }

  // 回答を質問順にソート
  const sortedAnswers = [...response.answers].sort((a, b) => a.question.order - b.question.order)

  return (
    <>
      <Head title="回答詳細" />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">回答詳細</h1>
          <Button 
            onClick={handleLogout} 
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </Button>
        </div>

        {/* 回答者情報 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>回答者情報</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">氏名</p>
                <p className="font-semibold">{response.user.first_name} {response.user.last_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">メールアドレス</p>
                <p className="font-semibold">{response.user.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">アンケート</p>
                <p className="font-semibold">{response.survey.title}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">ステータス</p>
                <p className="font-semibold">
                  {response.is_completed ? (
                    <span className="text-green-600">完了</span>
                  ) : (
                    <span className="text-yellow-600">未完了</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">回答日時</p>
                <p className="font-semibold">
                  {response.completed_at
                    ? new Date(response.completed_at).toLocaleString('ja-JP')
                    : new Date(response.created_at).toLocaleString('ja-JP')
                  }
                </p>
              </div>
              {response.time_spent && (
                <div>
                  <p className="text-sm text-gray-600">所要時間</p>
                  <p className="font-semibold">{Math.round(response.time_spent / 60)}分</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 回答内容 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>回答内容</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {sortedAnswers.length > 0 ? (
                sortedAnswers.map((answer, index) => (
                  <div key={answer.id} className="border-b pb-4 last:border-0">
                    <p className="font-semibold mb-2">
                      問{index + 1}. {answer.question.title}
                    </p>
                    <div className="ml-4">
                      {(answer.question.type === 'text' || answer.question.type === 'textarea') && (
                        <p className="text-gray-700 whitespace-pre-wrap">
                          {answer.value || '（未回答）'}
                        </p>
                      )}
                      {answer.question.type === 'rating' && (
                        <p className="text-gray-700">
                          評価: {answer.value ? `${answer.value} / 5` : '（未回答）'}
                        </p>
                      )}
                      {(answer.question.type === 'radio' || answer.question.type === 'select') && (
                        <p className="text-gray-700">
                          {answer.value || '（未回答）'}
                        </p>
                      )}
                      {answer.question.type === 'checkbox' && (
                        <p className="text-gray-700">
                          {answer.value ? (
                            (() => {
                              try {
                                const parsed = JSON.parse(answer.value)
                                return Array.isArray(parsed) ? parsed.join('、') : answer.value
                              } catch {
                                return answer.value
                              }
                            })()
                          ) : '（未回答）'}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">回答がありません。</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* アクションボタン */}
        <div className="flex justify-between items-center">
          <Link href="/admin/responses">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              一覧に戻る
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={handleDelete}
          >
            この回答を削除
          </Button>
        </div>
      </div>
    </>
  )
}