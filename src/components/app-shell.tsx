"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
  MenuIcon,
  ScrollTextIcon,
  Share2Icon,
  TargetIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"

import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"
import { logout } from "@/app/actions/auth"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/dashboard", label: "Content Generator", icon: ZapIcon },
  { href: "/dashboard/brand", label: "Brand Profile", icon: TargetIcon },
  { href: "/dashboard/accounts", label: "Social Accounts", icon: Share2Icon },
  { href: "/dashboard/history", label: "Content History", icon: ScrollTextIcon },
]

type ShellContextValue = {
  userName: string
  brandLabel: string | null
  openMobile: () => void
}

const ShellContext = React.createContext<ShellContextValue | null>(null)

function useShell() {
  const ctx = React.useContext(ShellContext)
  if (!ctx) throw new Error("useShell must be used inside AppShell")
  return ctx
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  )
}

export const COLLAPSE_COOKIE = "bufferai_sidebar"

export function AppShell({
  userName,
  brandLabel,
  n8nConfigured,
  defaultCollapsed,
  children,
}: {
  userName: string
  brandLabel: string | null
  n8nConfigured: boolean
  defaultCollapsed: boolean
  children: React.ReactNode
}) {
  const pathname = usePathname()
  // Seeded from a cookie the server already read, so there is no collapse flash.
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    document.cookie = `${COLLAPSE_COOKIE}=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`
  }

  const expanded = !collapsed

  const contextValue = React.useMemo(
    () => ({ userName, brandLabel, openMobile: () => setMobileOpen(true) }),
    [userName, brandLabel]
  )

  return (
    <ShellContext.Provider value={contextValue}>
      <div className="flex min-h-screen bg-background">
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-[#0f172a]/32 backdrop-blur-[3px] lg:hidden"
          />
        )}

        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col border-r border-border bg-sidebar transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:translate-x-0",
            expanded ? "w-64" : "w-64 lg:w-19",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-17 shrink-0 items-center gap-2.5 border-b border-border px-4.5">
            <BrandMark size="sm" />
            {expanded && (
              <div className="flex min-w-0 flex-col gap-px overflow-hidden">
                <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap">
                  BufferAI
                </span>
                <span className="text-[11px] whitespace-nowrap text-muted-foreground">
                  Social auto-pilot
                </span>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              className="ml-auto lg:hidden"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            >
              <XIcon />
            </Button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 p-3">
            {NAV.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href)
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2.75 rounded-lg border px-3 text-[13.5px] transition-colors",
                    active
                      ? "border-accent-border bg-accent font-semibold text-accent-foreground"
                      : "border-transparent font-medium text-[#475569] hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="flex w-5 shrink-0 items-center justify-center">
                    <Icon className="size-4.25" strokeWidth={1.9} />
                  </span>
                  {expanded && (
                    <span className="overflow-hidden whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex shrink-0 flex-col gap-2.5 border-t border-border p-3">
            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-xs font-semibold text-accent-foreground">
                {initials(userName)}
              </span>
              {expanded && (
                <div className="flex min-w-0 flex-col gap-px overflow-hidden">
                  <span className="truncate text-[13px] font-medium">{userName}</span>
                  <span className="text-[11px] whitespace-nowrap text-muted-foreground">
                    Free plan
                  </span>
                </div>
              )}
            </div>

            <div
              className={cn(
                "flex items-center gap-2 rounded-[9px] border px-2.5 py-2",
                n8nConfigured
                  ? "border-success-border bg-success-muted"
                  : "border-border bg-muted"
              )}
              title={
                n8nConfigured
                  ? "n8n webhook configured"
                  : "N8N_GENERATE_DRAFTS_URL is not set"
              }
            >
              <span
                className={cn(
                  "size-1.75 shrink-0 rounded-full",
                  n8nConfigured
                    ? "animate-[pulse-dot_2.2s_ease-in-out_infinite] bg-success"
                    : "bg-[#94a3b8]"
                )}
              />
              {expanded && (
                <span
                  className={cn(
                    "text-[11.5px] font-medium whitespace-nowrap",
                    n8nConfigured ? "text-success-foreground" : "text-muted-foreground"
                  )}
                >
                  {n8nConfigured ? "n8n Connected" : "n8n Not Configured"}
                </span>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleCollapsed}
              aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
              className="hidden h-8 w-full text-muted-foreground lg:inline-flex"
            >
              {expanded ? <ChevronsLeftIcon /> : <ChevronsRightIcon />}
            </Button>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </ShellContext.Provider>
  )
}

/**
 * Sticky page header. Rendered by each page (not the layout) so screens can put
 * their own stateful controls — like the generator's Generate button — in it.
 */
export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children?: React.ReactNode
}) {
  const { brandLabel, openMobile } = useShell()

  return (
    <header className="sticky top-0 z-20 flex min-h-17 flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-border bg-card/85 px-5 py-3 backdrop-blur-md sm:px-8">
      <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Open navigation"
          onClick={openMobile}
          className="lg:hidden"
        >
          <MenuIcon />
        </Button>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="truncate text-[17px] font-semibold tracking-tight">
            {title}
          </h1>
          <p className="truncate text-[12.5px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2.5">
        {children}

        {brandLabel && (
          <div className="flex h-8.5 shrink-0 items-center gap-2 rounded-full border border-border bg-card pr-3 pl-2.5 whitespace-nowrap">
            <span className="size-5 shrink-0 rounded-md bg-[linear-gradient(135deg,#7C3AED,#F43F5E)]" />
            <span className="text-[12.5px] text-muted-foreground">Brand:</span>
            <span className="max-w-40 truncate text-[12.5px] font-semibold">
              {brandLabel}
            </span>
          </div>
        )}

        <form action={logout}>
          <Button type="submit" variant="outline" size="sm">
            <XIcon />
            Sign out
          </Button>
        </form>
      </div>
    </header>
  )
}
