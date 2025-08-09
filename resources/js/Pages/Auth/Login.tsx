import React, { useState } from 'react'
import { Head, useForm } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { ClipboardList } from "lucide-react"

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    first_name: '',
    last_name: '',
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
              退職者アンケートにご協力ください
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
                />
                {errors.email && (
                  <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-slate-700 mb-1">
                  名前（任意）
                </label>
                <input
                  type="text"
                  id="first_name"
                  value={data.first_name}
                  onChange={(e) => setData('first_name', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-slate-700 mb-1">
                  姓（任意）
                </label>
                <input
                  type="text"
                  id="last_name"
                  value={data.last_name}
                  onChange={(e) => setData('last_name', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={processing}
              >
                {processing ? 'ログイン中...' : 'ログイン'}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">i</span>
                </div>
                <h3 className="font-semibold text-blue-800">ご注意</h3>
              </div>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• メールアドレスのみでログインできます</li>
                <li>• 名前の入力は任意です</li>
                <li>• 回答は完全に匿名で処理されます</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
