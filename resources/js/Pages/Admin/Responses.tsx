import React from 'react'
import { Head, Link, router } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { LogOut } from "lucide-react"

interface Response {
  id: string
  user: {
    first_name: string
    last_name: string
    email: string
  }
  survey: {
    title: string
  }
  is_completed: boolean
  completed_at: string | null
  created_at: string
}

interface ResponsesProps {
  responses: {
    data: Response[]
    links: any[]
  }
}

export default function Responses({ responses }: ResponsesProps) {
  const handleDelete = (responseId: string) => {
    if (confirm('この回答を削除してもよろしいですか？')) {
      router.delete(`/admin/responses/${responseId}`, {
        onSuccess: () => {
          router.reload()
        }
      })
    }
  }
  
  const handleLogout = () => {
    router.post('/logout')
  }
  
  return (
    <>
      <Head title="回答一覧" />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">回答一覧</h1>
          <Button 
            onClick={handleLogout} 
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </Button>
        </div>
        
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4">回答者</th>
                    <th className="text-left p-4">メール</th>
                    <th className="text-left p-4">アンケート</th>
                    <th className="text-left p-4">状態</th>
                    <th className="text-left p-4">回答日時</th>
                    <th className="text-left p-4">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {responses.data.map((response) => (
                    <tr key={response.id} className="border-b">
                      <td className="p-4">{response.user.first_name} {response.user.last_name}</td>
                      <td className="p-4">{response.user.email}</td>
                      <td className="p-4">{response.survey.title}</td>
                      <td className="p-4">
                        {response.is_completed ? (
                          <span className="text-green-600">完了</span>
                        ) : (
                          <span className="text-yellow-600">未完了</span>
                        )}
                      </td>
                      <td className="p-4">
                        {response.completed_at
                          ? new Date(response.completed_at).toLocaleString('ja-JP')
                          : new Date(response.created_at).toLocaleString('ja-JP')
                        }
                      </td>
                      <td className="p-4 space-x-2">
                        <Link href={`/admin/responses/${response.id}`}>
                          <Button size="sm" variant="outline">詳細</Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(response.id)}
                          className="text-red-600"
                        >
                          削除
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-8">
          <Link href="/admin">
            <Button variant="outline">管理画面に戻る</Button>
          </Link>
        </div>
      </div>
    </>
  )
}