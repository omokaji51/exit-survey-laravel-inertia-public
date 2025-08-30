import React, { useState } from 'react'
import { Head, useForm, Link } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { ClipboardList, Lock } from "lucide-react"

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/login')
  }

  return (
    <>
      <Head title="ログイン - 退職者アンケート" />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl">ログイン</CardTitle>
            <p className="text-slate-600">
              退職者アンケートシステムへようこそ
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                  メールアドレス *
                </label>
                <input
                  type="email"
                  id="email"
                  value={data.email}
                  onChange={(e) => setData('email', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  data-testid="email-input"
                />
                {errors.email && (
                  <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                  パスワード *
                </label>
                <input
                  type="password"
                  id="password"
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  minLength={8}
                  data-testid="password-input"
                />
                {errors.password && (
                  <p className="text-red-600 text-sm mt-1">{errors.password}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={processing}
                data-testid="login-submit"
              >
                {processing ? 'ログイン中...' : 'ログイン'}
              </Button>

              <div className="text-center text-sm">
                <span className="text-slate-600">アカウントをお持ちでない方は</span>
                <Link href="/register" className="text-blue-600 hover:underline ml-1">
                  こちらから登録
                </Link>
              </div>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <Lock className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-blue-800">セキュリティ強化のお知らせ</h3>
              </div>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• パスワード認証が必須になりました</li>
                <li>• 管理者機能へのアクセスが制限されました</li>
                <li>• すべての操作が監査ログに記録されます</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}