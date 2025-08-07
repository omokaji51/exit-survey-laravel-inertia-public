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
import { Clock } from "lucide-react"

interface TimeWarningModalProps {
  isOpen: boolean
  onClose: () => void
}

export function TimeWarningModal({ isOpen, onClose }: TimeWarningModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 mb-4">
            <Clock className="h-6 w-6 text-amber-600" />
          </div>
          <DialogTitle className="text-center text-lg font-semibold text-slate-900" data-testid="title-time-warning">
            残り時間が5分を切りました
          </DialogTitle>
          <DialogDescription className="text-center mt-2" data-testid="text-time-warning">
            アンケートの回答時間が残り5分を切りました。時間内に回答を完了してください。
            時間切れになると、現在までの回答が自動的に保存されます。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button 
            onClick={onClose}
            data-testid="button-continue-survey"
          >
            アンケートを続ける
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
