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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <DialogTitle className="text-center text-lg font-semibold text-slate-900" data-testid="title-completion">
            アンケートが完了しました
          </DialogTitle>
          <DialogDescription className="text-center mt-2" data-testid="text-completion">
            アンケートへのご回答ありがとうございました。
            あなたの貴重なフィードバックは、今後の改善に役立てさせていただきます。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Link href="/home">
            <Button data-testid="button-back-to-home">
              ホームに戻る
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
