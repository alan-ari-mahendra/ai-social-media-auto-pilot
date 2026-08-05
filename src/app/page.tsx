import Link from 'next/link'
import { ArrowRightIcon, ScrollTextIcon, TargetIcon, ZapIcon } from 'lucide-react'

import { BrandMark } from '@/components/brand-mark'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const FEATURES = [
  {
    icon: TargetIcon,
    title: 'One brand profile',
    body: 'Niche, tone, audience and visual rules — every draft is grounded in them.',
  },
  {
    icon: ZapIcon,
    title: 'Three drafts a day',
    body: 'Captions and matching visuals generated on demand through your n8n workflow.',
  },
  {
    icon: ScrollTextIcon,
    title: 'Publish and track',
    body: 'Send to Instagram, Facebook or TikTok, then follow every post in one history.',
  },
]

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <div className="flex flex-col gap-px">
            <span className="text-[15px] font-semibold tracking-tight">BufferAI</span>
            <span className="text-[11px] text-muted-foreground">Social auto-pilot</span>
          </div>
        </div>
        <Link href="/login" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
          Sign in
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-12 px-5 py-16 sm:px-8">
        <div className="flex max-w-2xl flex-col items-center gap-5 text-center">
          <span className="inline-flex h-5.5 items-center rounded-full bg-destructive-muted px-2.5 text-[11px] font-semibold text-destructive">
            FREE — NO CARD
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Your social media, on auto-pilot
          </h1>
          <p className="max-w-xl text-base text-pretty text-muted-foreground">
            BufferAI writes three on-brand caption variations a day with matching
            visuals, then publishes them for you. Set your brand voice once.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className={cn(buttonVariants({ size: 'lg' }))}>
              Get started free
              <ArrowRightIcon />
            </Link>
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="flex flex-col gap-2.5 rounded-card border border-border bg-card p-5 shadow-card"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-accent text-accent-foreground">
                  <Icon className="size-4.5" strokeWidth={1.9} />
                </span>
                <span className="text-[15px] font-semibold">{feature.title}</span>
                <p className="text-[13.5px] text-pretty text-muted-foreground">
                  {feature.body}
                </p>
              </div>
            )
          })}
        </div>
      </main>

      <footer className="px-5 py-8 text-center text-xs text-muted-foreground sm:px-8">
        BufferAI — AI Social Media Auto-Pilot
      </footer>
    </div>
  )
}
