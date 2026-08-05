import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Styled native select. The design uses a plain `<select>` with a custom
 * chevron, so this keeps native keyboard/mobile behaviour and works inside
 * forms without JavaScript.
 */
function Select({
  className,
  containerClassName,
  children,
  ...props
}: React.ComponentProps<"select"> & { containerClassName?: string }) {
  return (
    <div className={cn("relative w-full", containerClassName)}>
      <select
        data-slot="select"
        className={cn(
          "h-10 w-full cursor-pointer appearance-none rounded-lg border border-input bg-card py-0 pr-9 pl-3 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

export { Select }
