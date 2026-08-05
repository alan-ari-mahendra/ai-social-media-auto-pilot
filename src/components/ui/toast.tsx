"use client"

import * as React from "react"
import { CheckIcon, TriangleAlertIcon } from "lucide-react"

type ToastTone = "success" | "error"

type Toast = {
  id: number
  message: string
  tone: ToastTone
}

type ToastFn = (message: string, tone?: ToastTone) => void

const ToastContext = React.createContext<ToastFn>(() => {})

/** Bottom-centred pill toast, matching the design's single-message pattern. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = React.useState<Toast | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = React.useCallback<ToastFn>((message, tone = "success") => {
    if (timer.current) clearTimeout(timer.current)
    setToast({ id: Date.now(), message, tone })
    timer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2"
      >
        {toast && (
          <div
            key={toast.id}
            className="flex max-w-[min(28rem,calc(100vw-2rem))] items-center gap-2.5 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-[0_12px_30px_-10px_rgb(15_23_42_/_0.6)] [animation:rise_0.18s_ease_both]"
          >
            {toast.tone === "success" ? (
              <CheckIcon className="size-4 shrink-0 text-[#4ade80]" strokeWidth={2.4} />
            ) : (
              <TriangleAlertIcon
                className="size-4 shrink-0 text-[#fda4af]"
                strokeWidth={2.2}
              />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return React.useContext(ToastContext)
}
