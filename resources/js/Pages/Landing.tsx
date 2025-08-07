import { Head, Link } from '@inertiajs/react'
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card"
import { Button } from "@/Components/ui/button"
import { ClipboardList, Clock, Shield } from "lucide-react"

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/login"
  }

  return (
    <>
      <Head title="退職者アンケートシステム" />
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center">
                <ClipboardList className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl font-bold text-slate-800 mb-4" data-testid="title-main">
              退職者アンケートシステム
            </h1>
            
            <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto" data-testid="text-description">
              貴重なご意見をお聞かせください。あなたのフィードバックは、
              より良い職場環境の構築に活用させていただきます。
            </p>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <Card>
                <CardHeader>
                  <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">30分制限</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">
                    アンケートは30分以内で完了できるよう設計されています。
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Shield className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">完全匿名</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">
                    ご回答は匿名で処理され、個人を特定されることはありません。
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <ClipboardList className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">自動保存</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">
                    回答は自動的に保存され、途中で中断しても安心です。
                  </p>
                </CardContent>
              </Card>
            </div>

            <Button 
              onClick={handleLogin} 
              size="lg" 
              className="px-8 py-3"
              data-testid="button-login"
            >
              ログインしてアンケートを開始
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
