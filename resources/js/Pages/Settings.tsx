import React from 'react'
import { Head, Link, useForm, usePage } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { Settings as SettingsIcon, Mail, Home } from "lucide-react"

interface AdminSetting {
  id?: string
  email_notifications: boolean
  notification_email?: string
  language: string
}

interface SettingsProps {
  settings: AdminSetting
}

export default function Settings() {
  const { settings } = usePage().props as SettingsProps
  
  const { data, setData, post, processing, errors } = useForm({
    email_notifications: settings?.email_notifications || false,
    notification_email: settings?.notification_email || '',
    language: settings?.language || 'ja',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/settings')
  }

  return (
    <>
      <Head title="設定 - 退職者アンケート" />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                  <SettingsIcon className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-slate-800">
                  設定
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/home">
                  <Button variant="outline" size="sm">
                    <Home className="w-4 h-4 mr-2" />
                    ホームに戻る
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    管理画面
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>アンケート設定</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-slate-900 mb-4">通知設定</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="email_notifications"
                          type="checkbox"
                          checked={data.email_notifications}
                          onChange={(e) => setData('email_notifications', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-slate-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="email_notifications" className="font-medium text-slate-700">
                          メール通知を有効にする
                        </label>
                        <p className="text-slate-500">
                          アンケートが完了した時にメール通知を受け取ります
                        </p>
                      </div>
                    </div>
                    
                    {data.email_notifications && (
                      <div>
                        <label htmlFor="notification_email" className="block text-sm font-medium text-slate-700 mb-1">
                          通知先メールアドレス
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-slate-400" />
                          </div>
                          <input
                            type="email"
                            id="notification_email"
                            value={data.notification_email}
                            onChange={(e) => setData('notification_email', e.target.value)}
                            className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2"
                            placeholder="admin@example.com"
                          />
                        </div>
                        {errors.notification_email && (
                          <p className="mt-2 text-sm text-red-600">{errors.notification_email}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-slate-900 mb-4">言語設定</h3>
                  
                  <div className="mt-1">
                    <select
                      id="language"
                      value={data.language}
                      onChange={(e) => setData('language', e.target.value)}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                      <option value="ja">日本語</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
                
                <div className="pt-5">
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => window.location.href = '/home'}
                      className="mr-3"
                    >
                      キャンセル
                    </Button>
                    <Button
                      type="submit"
                      disabled={processing}
                    >
                      {processing ? '保存中...' : '設定を保存'}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  )
}
