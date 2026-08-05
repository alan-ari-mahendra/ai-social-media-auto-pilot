import { ZapIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const sizes = {
  sm: { box: "size-8 rounded-[9px]", icon: "size-[17px]" },
  md: { box: "size-9.5 rounded-[11px]", icon: "size-[19px]" },
  lg: { box: "size-12 rounded-[14px]", icon: "size-6" },
}

/** The violet→rose gradient lightning mark used in the sidebar, auth and landing. */
export function BrandMark({
  size = "sm",
  className,
}: {
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-[linear-gradient(135deg,#7C3AED,#A855F7_55%,#F43F5E)] text-white",
        sizes[size].box,
        className
      )}
    >
      <ZapIcon className={sizes[size].icon} strokeWidth={2.1} />
    </span>
  )
}
