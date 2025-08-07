import React, { useState } from 'react'
import { Head, Link, usePage } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { BarChart, Users, FileText, Trash2 } from "lucide-react"

interface Survey {
  id: string
  title: string
  responses_count: number
}

interface Stats {
  completedResponses: number
  incompleteResponses: number
  totalResponses: number
}

interface AdminProps {
  surveys: Survey[]
  stats: Stats
}

export default function Admin() {
  const { surveys, stats } = usePage().props as AdminProps
  const [responses, setResponses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  const fetchResponses = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/admin/responses')
      const data = await response.json()
      setResponses(data.data)
    } catch (error) {
      console.error('Failed to fetch responses:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleDeleteResponse = async (responseId: string) => {
    if (!confirm('この回答を削除してもよろしいですか？この操作は元に戻せません。')) {
      return
    }
    
    try {
      await fetch(`/admin/responses/${responseId}`, {
        method: 'DELETE',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      })
      
      setResponses(prev => prev.filter(r => r.id !== responseId))
      
    } catch (error) {
      console.error('Failed to delete response:', error)
    }
  }
  
  return (
    <>
      <Head title="管理画面 - 退職者アンケート" />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                  <BarChart className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-slate-800">
                  管理画面
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/home" className="text-sm text-blue-600 hover:text-blue-800">
                  ホームに戻る
                </Link>
                <Link href="/settings">
                  <Button variant="outline" size="sm">
                    設定
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">完了した回答</p>
                    <h3 className="text-2xl font-bold text-slate-800">{stats.completedResponses}</h3>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">未完了の回答</p>
                    <h3 className="text-2xl font-bold text-slate-800">{stats.incompleteResponses}</h3>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">総回答数</p>
                    <h3 className="text-2xl font-bold text-slate-800">{stats.totalResponses}</h3>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">
              アンケート一覧
            </h2>
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      アンケート名
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      回答数
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      アクション
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {surveys.map((survey) => (
                    <tr key={survey.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{survey.title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-500">{survey.responses_count}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Link href={`/admin/surveys/${survey.id}`} className="text-blue-600 hover:text-blue-900 mr-4">
                          詳細
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-slate-800">
                回答一覧
              </h2>
              <Button onClick={fetchResponses} disabled={isLoading}>
                {isLoading ? '読み込み中...' : '回答を読み込む'}
              </Button>
            </div>
            
            {responses.length > 0 ? (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        ユーザー
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        アンケート
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        ステータス
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        開始日時
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        アクション
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {responses.map((response) => (
                      <tr key={response.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-900">{response.user?.email || 'Unknown'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-900">{response.survey?.title || 'Unknown'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            response.is_completed 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {response.is_completed ? '完了' : '未完了'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {new Date(response.started_at).toLocaleString('ja-JP')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link href={`/admin/responses/${response.id}`} className="text-blue-600 hover:text-blue-900 mr-4">
                            詳細
                          </Link>
                          <button
                            onClick={() => handleDeleteResponse(response.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-slate-500">
                    {isLoading ? '回答を読み込んでいます...' : '回答を読み込むボタンをクリックしてください'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </>
  )
}
