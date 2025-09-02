import React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/Components/ui/dialog"
import { Button } from "@/Components/ui/button"
import { CheckCircle } from "lucide-react"
import { Link } from "@inertiajs/react"

interface CompletionModalProps {
  isOpen: boolean
}

export function CompletionModal({ isOpen }: CompletionModalProps) {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="pt-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl font-semibold text-slate-900" data-testid="title-completion">
            アンケートが完了しました
          </DialogTitle>
          <DialogDescription className="text-center mt-3 text-base" data-testid="text-completion">
            アンケートへのご回答ありがとうございました。<br />
            あなたの貴重なフィードバックは、今後の改善に役立てさせていただきます。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center mt-6">
          <Link href="/home" className="w-full sm:w-auto">
            <Button data-testid="button-back-to-home" className="w-full sm:w-auto">
              ホームに戻る
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
