import React from 'react'
import { Head, Link, router } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { BarChart, Users, FileText, LogOut } from "lucide-react"

interface Stats {
  total_responses: number
  completed_responses: number
  completion_rate: number
  average_time: number
}

interface DashboardProps {
  stats: Stats
  recent_responses: any[]
}

export default function Dashboard({ stats, recent_responses }: DashboardProps) {
  const handleLogout = () => {
    router.post('/logout')
  }
  
  return (
    <>
      <Head title="管理画面" />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">管理画面</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">総回答数</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_responses}</div>
            </CardContent>
          </Card>
          
          <Card className="rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">完了回答数</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed_responses}</div>
            </CardContent>
          </Card>
          
          <Card className="rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">完了率</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completion_rate}%</div>
            </CardContent>
          </Card>
          
          <Card className="rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">平均時間</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.average_time}分</div>
            </CardContent>
          </Card>
        </div>
        
        <div className="flex space-x-4 mb-8">
          <Link href="/admin/responses">
            <Button>回答一覧を見る</Button>
          </Link>
          <Link href="/settings">
            <Button variant="outline">設定</Button>
          </Link>
        </div>
        
        {recent_responses.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>最近の回答</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recent_responses.map((response) => (
                  <div key={response.id} className="flex justify-between items-center p-2 hover:bg-gray-50">
                    <div>
                      <span className="font-medium">{response.user?.first_name} {response.user?.last_name}</span>
                      <span className="text-sm text-gray-500 ml-2">
                        {new Date(response.created_at).toLocaleString('ja-JP')}
                      </span>
                    </div>
                    <Link href={`/admin/responses/${response.id}`}>
                      <Button size="sm" variant="outline">詳細</Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        <div className="mt-8 flex justify-end">
          <Button 
            onClick={handleLogout} 
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </Button>
        </div>
      </div>
    </>
  )
}