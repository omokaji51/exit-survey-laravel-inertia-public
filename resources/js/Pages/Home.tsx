import React from 'react'
import { Head, Link, usePage, router } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { Clock, ClipboardList, User, LogOut, CheckCircle } from "lucide-react"

interface Survey {
  id: number
  title: string
  description?: string
  timeLimit: number
  isActive: boolean
  isCompleted?: boolean
  completedAt?: string | null
}

interface HomeProps {
  user: {
    id: number
    email?: string
    firstName?: string
    lastName?: string
    is_demo?: boolean
    role?: string
  }
  surveys: Survey[]
}

export default function Home() {
  const { user, surveys } = usePage().props as HomeProps

  const handleLogout = () => {
    router.post('/logout')
  }

  return (
    <>
      <Head title="退職者アンケート - ホーム" />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <ClipboardList className="w-4 h-4 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-slate-800" data-testid="title-header">
                  退職者アンケート
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="text-sm text-slate-600" data-testid="text-username">
                    {user?.firstName || user?.email || "ユーザー"}
                  </span>
                </div>
                {user?.role === 'admin' && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm">
                      管理画面
                    </Button>
                  </Link>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  ログアウト
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          {user.is_demo && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-semibold text-yellow-800 mb-2">デモユーザーモード</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• 簡易版アンケート（5問）のみ回答可能です</li>
                <li>• 回答データは終了時またはログアウト時に自動削除されます</li>
                <li>• 5分以内に回答を完了してください（未完了の場合は強制ログアウトされます）</li>
                <li>• 何度でも繰り返し体験できます</li>
              </ul>
            </div>
          )}
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-2" data-testid="title-available-surveys">
              利用可能なアンケート
            </h2>
            <p className="text-slate-600" data-testid="text-survey-description">
              以下のアンケートにご回答ください。制限時間内に完了していただく必要があります。
            </p>
          </div>

          {surveys && surveys.length > 0 ? (
            <div className="space-y-4">
              {surveys.map((survey) => (
                <Card key={survey.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span data-testid={`text-survey-title-${survey.id}`}>{survey.title}</span>
                      <div className="flex items-center text-sm text-slate-500">
                        <Clock className="w-4 h-4 mr-1" />
                        <span data-testid={`text-time-limit-${survey.id}`}>
                          {survey.timeLimit}分
                        </span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {survey.description && (
                      <p className="text-slate-600 mb-4" data-testid={`text-survey-description-${survey.id}`}>
                        {survey.description}
                      </p>
                    )}
                    {survey.isCompleted ? (
                      <div className="flex items-center space-x-2 text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium">回答済み</span>
                        {survey.completedAt && (
                          <span className="text-sm text-slate-500">
                            ({new Date(survey.completedAt).toLocaleDateString('ja-JP')})
                          </span>
                        )}
                      </div>
                    ) : (
                      <Link href={`/survey/${survey.id}`}>
                        <Button data-testid={`button-start-survey-${survey.id}`}>
                          アンケートを開始
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-slate-500" data-testid="text-no-surveys">
                  現在利用可能なアンケートはありません。
                </p>
              </CardContent>
            </Card>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">i</span>
              </div>
              <h3 className="font-semibold text-blue-800">ご注意</h3>
            </div>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• アンケートは一度開始すると制限時間内に完了する必要があります</li>
              <li>• 回答は自動的に保存されますが、完了ボタンを押すまで提出されません</li>
              <li>• 途中で離脱した場合、後から続きを再開できます</li>
            </ul>
          </div>
        </main>
      </div>
    </>
  )
}
