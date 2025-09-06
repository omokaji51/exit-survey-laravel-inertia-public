import React from 'react'
import { Head, router, useForm } from '@inertiajs/react'
import { Button } from "@/Components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Label } from "@/Components/ui/label"
import { Input } from "@/Components/ui/input"
import { Checkbox } from "@/Components/ui/checkbox"
import { LogOut, Save } from "lucide-react"

interface AdminSettings {
  id?: number
  notification_email: string | null
  from_email: string
  email_notifications_enabled: boolean
}

interface SettingsProps {
  settings: AdminSettings
}

export default function Settings({ settings }: SettingsProps) {
  const { data, setData, put, processing, errors } = useForm({
    notification_email: settings.notification_email || '',
    from_email: settings.from_email || 'noreply@example.com',
    email_notifications_enabled: settings.email_notifications_enabled || false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.post('/settings', data)
  }

  const handleLogout = () => {
    router.post('/logout')
  }

  return (
    <>
      <Head title="管理設定" />
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">管理設定</h1>
          <Button 
            onClick={handleLogout} 
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </Button>
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>メール通知設定</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="email_notifications_enabled"
                  checked={data.email_notifications_enabled}
                  onCheckedChange={(checked) => 
                    setData('email_notifications_enabled', checked as boolean)
                  }
                />
                <Label 
                  htmlFor="email_notifications_enabled" 
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  メール通知を有効にする
                </Label>
              </div>

              {data.email_notifications_enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="notification_email">通知先メールアドレス</Label>
                    <Input
                      id="notification_email"
                      type="email"
                      value={data.notification_email}
                      onChange={(e) => setData('notification_email', e.target.value)}
                      placeholder="admin@example.com"
                      className={errors.notification_email ? 'border-red-500' : ''}
                    />
                    {errors.notification_email && (
                      <p className="text-sm text-red-500">{errors.notification_email}</p>
                    )}
                    <p className="text-sm text-gray-500">
                      アンケートが完了した際に通知を送信するメールアドレス
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="from_email">送信元メールアドレス</Label>
                    <Input
                      id="from_email"
                      type="email"
                      value={data.from_email}
                      onChange={(e) => setData('from_email', e.target.value)}
                      required
                      className={errors.from_email ? 'border-red-500' : ''}
                    />
                    {errors.from_email && (
                      <p className="text-sm text-red-500">{errors.from_email}</p>
                    )}
                    <p className="text-sm text-gray-500">
                      通知メールの送信元として表示されるメールアドレス
                    </p>
                  </div>
                </>
              )}

              <div className="flex justify-between items-center pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.visit('/admin')}
                >
                  キャンセル
                </Button>
                <Button
                  type="submit"
                  disabled={processing}
                  className="flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  設定を保存
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </>
  )
}