'use client'

import * as React from 'react'
import { CheckIcon, LoaderCircleIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/toast'
import { PLATFORM_META, PlatformIcon } from '@/components/platform-icon'
import { markDraftPosted } from '@/app/actions/drafts'
import { SOCIAL_PLATFORMS, type SocialPlatform } from '@/lib/schema'
import { cn } from '@/lib/utils'

export type MarkPostedTarget = { id: number; label: string }

/**
 * For content shot and uploaded outside the app (video scripts today). Skips
 * n8n entirely and records the outcome the user reports.
 */
export function MarkPostedModal({
  userId,
  target,
  onClose,
  onSaved,
}: {
  userId: number
  target: MarkPostedTarget | null
  onClose: () => void
  onSaved?: () => void
}) {
  return (
    <Dialog open={target !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        {target && (
          <MarkPostedBody
            key={target.id}
            userId={userId}
            target={target}
            onClose={onClose}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function MarkPostedBody({
  userId,
  target,
  onClose,
  onSaved,
}: {
  userId: number
  target: MarkPostedTarget
  onClose: () => void
  onSaved?: () => void
}) {
  const toast = useToast()
  const [selected, setSelected] = React.useState<SocialPlatform[]>([])
  const [postUrl, setPostUrl] = React.useState('')
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10))
  const [saving, setSaving] = React.useState(false)

  function toggle(platform: SocialPlatform) {
    setSelected((current) =>
      current.includes(platform)
        ? current.filter((p) => p !== platform)
        : [...current, platform]
    )
  }

  async function handleSubmit() {
    if (selected.length === 0) {
      toast('Pick at least one platform', 'error')
      return
    }

    setSaving(true)
    try {
      await markDraftPosted(userId, target.id, {
        platforms: selected,
        postUrl: postUrl.trim() || undefined,
        publishedAt: date ? new Date(date).toISOString() : undefined,
      })
      toast('Marked as posted')
      onSaved?.()
      onClose()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Mark as posted</DialogTitle>
        <DialogDescription>
          Record that {target.label} was filmed and uploaded outside BufferAI.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4.5">
        <div className="flex flex-col gap-2.5">
          <span className="text-[13px] font-semibold">Posted to</span>
          <div className="flex flex-wrap gap-2.5">
            {SOCIAL_PLATFORMS.map((platform) => {
              const on = selected.includes(platform)

              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => toggle(platform)}
                  className={cn(
                    'inline-flex h-10.5 items-center gap-2.25 rounded-[11px] border-[1.5px] px-3.5 text-[13.5px] transition-colors',
                    on
                      ? 'border-primary bg-accent font-semibold'
                      : 'border-border bg-card font-medium'
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex size-5.5 shrink-0 items-center justify-center rounded-[7px]',
                      PLATFORM_META[platform].badgeClass
                    )}
                  >
                    <PlatformIcon platform={platform} className="size-3" />
                  </span>
                  {PLATFORM_META[platform].name}
                  {on && <CheckIcon className="size-3.5 text-primary" strokeWidth={2.4} />}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="posted-date" className="text-xs text-muted-foreground">
            Date posted
          </Label>
          <Input
            id="posted-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="post-url" className="text-xs text-muted-foreground">
            Post URL (optional)
          </Label>
          <Input
            id="post-url"
            type="url"
            value={postUrl}
            onChange={(e) => setPostUrl(e.target.value)}
            placeholder="https://instagram.com/reel/…"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button variant="brand" onClick={handleSubmit} disabled={saving}>
          {saving ? <LoaderCircleIcon className="animate-spin" /> : <CheckIcon />}
          Mark as Posted
        </Button>
      </div>
    </>
  )
}
