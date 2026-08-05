import * as React from "react"

import { cn } from "@/lib/utils"

export type StatusTone = "success" | "warning" | "danger" | "brand" | "neutral"

const toneClasses: Record<StatusTone, string> = {
  success: "bg-success-muted text-success-foreground",
  warning: "bg-warning-muted text-warning-foreground",
  danger: "bg-destructive-muted text-destructive",
  brand: "bg-accent text-accent-foreground",
  neutral: "bg-muted text-muted-foreground",
}

const dotClasses: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  brand: "bg-primary",
  neutral: "bg-[#94a3b8]",
}

/** The pill-with-dot used for account status, draft status and log entries. */
function StatusPill({
  tone = "neutral",
  dot = true,
  pulse = false,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  tone?: StatusTone
  dot?: boolean
  pulse?: boolean
}) {
  return (
    <span
      data-slot="status-pill"
      className={cn(
        "inline-flex h-6.5 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold whitespace-nowrap",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            dotClasses[tone],
            pulse && "animate-[pulse-dot_2.2s_ease-in-out_infinite]"
          )}
        />
      )}
      {children}
    </span>
  )
}

export { StatusPill }
