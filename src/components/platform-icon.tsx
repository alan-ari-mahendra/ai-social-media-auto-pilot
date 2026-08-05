import type { SocialPlatform } from "@/lib/schema"
import { cn } from "@/lib/utils"

export const PLATFORM_META: Record<
  SocialPlatform,
  { name: string; description: string; badgeClass: string; buttonClass: string }
> = {
  instagram: {
    name: "Instagram",
    description: "Feed posts, carousels and reels",
    badgeClass:
      "bg-[linear-gradient(135deg,#833AB4,#E1306C_55%,#F77737)] text-white",
    buttonClass:
      "bg-[linear-gradient(135deg,#833AB4,#E1306C_60%,#F77737)] text-white hover:brightness-106",
  },
  facebook: {
    name: "Facebook",
    description: "Page posts and link previews",
    badgeClass: "bg-[#1877F2] text-white",
    buttonClass: "bg-[#1877F2] text-white hover:bg-[#1466D6]",
  },
  tiktok: {
    name: "TikTok",
    description: "Short-form video uploads",
    badgeClass: "bg-[#0F172A] text-[#22D3EE]",
    buttonClass: "bg-[#0F172A] text-[#22D3EE] hover:bg-[#1E293B]",
  },
}

/** Brand glyphs. Facebook and TikTok are filled marks, Instagram is stroked. */
export function PlatformIcon({
  platform,
  className,
}: {
  platform: SocialPlatform
  className?: string
}) {
  const shared = cn("shrink-0", className)

  if (platform === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={shared}
        aria-hidden
      >
        <rect width="20" height="20" x="2" y="2" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    )
  }

  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={shared} aria-hidden>
        <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v7.816a24.16 24.16 0 0 1-3.599.081z" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={shared} aria-hidden>
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  )
}

/** Rounded-square brand badge with the glyph inside. */
export function PlatformBadge({
  platform,
  className,
  iconClassName,
}: {
  platform: SocialPlatform
  className?: string
  iconClassName?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[7px]",
        PLATFORM_META[platform].badgeClass,
        className
      )}
      title={PLATFORM_META[platform].name}
    >
      <PlatformIcon platform={platform} className={cn("size-3", iconClassName)} />
    </span>
  )
}
