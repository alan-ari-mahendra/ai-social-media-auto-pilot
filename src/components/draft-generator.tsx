'use client'

import * as React from 'react'
import Image from 'next/image'
import {
  ArrowRightIcon,
  CheckIcon,
  ClipboardCopyIcon,
  CopyIcon,
  ExpandIcon,
  LoaderCircleIcon,
  PencilIcon,
  RefreshCwIcon,
  SaveIcon,
  SparklesIcon,
  XIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast'
import { PageHeader } from '@/components/app-shell'
import { PublishModal, type PublishTarget } from '@/components/publish-modal'
import { MarkPostedModal, type MarkPostedTarget } from '@/components/mark-posted-modal'
import { CarouselViewer } from '@/components/carousel-viewer'
import { CONTENT_TYPE_META } from '@/components/content-type'
import {
  generateDrafts,
  regenerateDraft,
  updateDraft,
  type DraftResult,
} from '@/app/actions/drafts'
import { CONTENT_TYPES, type BrandProfile, type ContentType, type SocialPlatform } from '@/lib/schema'
import { cn } from '@/lib/utils'

type Props = {
  userId: number
  brandProfile: BrandProfile
  lastRunAt: Date | null
  connected: SocialPlatform[]
}

function formatLastRun(date: Date | null) {
  if (!date) return 'never'

  const value = new Date(date)
  const today = new Date()
  const sameDay = value.toDateString() === today.toDateString()
  const time = value.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })

  if (sameDay) return `today ${time}`

  return `${value.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  })} ${time}`
}

export function DraftGenerator({
  userId,
  brandProfile,
  lastRunAt,
  connected,
}: Props) {
  const toast = useToast()
  const [loading, setLoading] = React.useState(false)
  const [drafts, setDrafts] = React.useState<DraftResult[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState<number | null>(null)
  const [lightbox, setLightbox] = React.useState<string | null>(null)
  const [publishTarget, setPublishTarget] = React.useState<PublishTarget | null>(null)
  const [lastRun, setLastRun] = React.useState<Date | null>(lastRunAt)
  const [brief, setBrief] = React.useState('')
  const [contentType, setContentType] = React.useState<ContentType>('single_image')
  const [editingId, setEditingId] = React.useState<number | null>(null)
  const [editCaption, setEditCaption] = React.useState('')
  const [editHashtags, setEditHashtags] = React.useState('')
  const [editScript, setEditScript] = React.useState('')
  const [savingEdit, setSavingEdit] = React.useState(false)
  const [regeneratingId, setRegeneratingId] = React.useState<number | null>(null)
  const [markPostedTarget, setMarkPostedTarget] = React.useState<MarkPostedTarget | null>(null)

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    setDrafts([])
    setEditingId(null)

    try {
      const result = await generateDrafts(
        brandProfile.id,
        userId,
        contentType,
        brief || undefined
      )
      setDrafts(result.drafts ?? [])
      setLastRun(new Date())
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Generation failed'
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegenerate(draft: DraftResult) {
    if (regeneratingId !== null || loading) return

    setRegeneratingId(draft.draft_id)
    try {
      const replacement = await regenerateDraft(
        brandProfile.id,
        userId,
        draft.draft_id,
        draft.content_type,
        brief || undefined
      )
      setDrafts((current) =>
        current.map((d) => (d.draft_id === draft.draft_id ? replacement : d))
      )
      toast('Draft regenerated')
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Regeneration failed'
      toast(message, 'error')
    } finally {
      setRegeneratingId(null)
    }
  }

  function startEdit(draft: DraftResult) {
    setEditingId(draft.draft_id)
    setEditCaption(draft.caption)
    setEditHashtags(draft.hashtags.join(' '))
    setEditScript(draft.script ?? '')
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit(draft: DraftResult) {
    const hashtags = editHashtags.split(/\s+/).map((t) => t.trim()).filter(Boolean)
    const isScript = draft.content_type === 'video_script'

    setSavingEdit(true)
    try {
      await updateDraft(userId, draft.draft_id, {
        caption: editCaption,
        hashtags,
        ...(isScript ? { script: editScript } : {}),
      })
      setDrafts((current) =>
        current.map((d) =>
          d.draft_id === draft.draft_id
            ? { ...d, caption: editCaption, hashtags, ...(isScript ? { script: editScript } : {}) }
            : d
        )
      )
      setEditingId(null)
      toast('Draft updated')
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not save changes'
      toast(message, 'error')
    } finally {
      setSavingEdit(false)
    }
  }

  async function copy(text: string, message: string, index?: number) {
    try {
      await navigator.clipboard.writeText(text)
      toast(message)
      if (index !== undefined) {
        setCopied(index)
        setTimeout(() => setCopied(null), 1600)
      }
    } catch {
      toast('Could not copy to clipboard', 'error')
    }
  }

  const isEmpty = !loading && drafts.length === 0 && !error

  return (
    <>
      <PageHeader
        title="Daily Generator"
        subtitle="Three fresh drafts a day, written from your brand profile"
      >
        <Button onClick={handleGenerate} disabled={loading}>
          {loading ? <LoaderCircleIcon className="animate-spin" /> : <SparklesIcon />}
          {loading ? 'Generating…' : "Generate Today's Drafts"}
        </Button>
      </PageHeader>

      <div className="px-5 pt-7 pb-12 sm:px-8">
        <div className="flex flex-col gap-5 rounded-card border border-border bg-card px-6 py-5.5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex items-center gap-2.25">
                <h2 className="text-xl font-semibold tracking-tight">
                  Today&apos;s drafts
                </h2>
                <span className="inline-flex h-5.5 items-center rounded-full bg-destructive-muted px-2.25 text-[11px] font-semibold text-destructive">
                  3 VARIATIONS
                </span>
              </div>
              <p className="text-[13.5px] text-muted-foreground">
                Niche{' '}
                <span className="font-medium text-foreground">{brandProfile.niche}</span>
                {' · '}Tone{' '}
                <span className="font-medium text-foreground">
                  {brandProfile.toneOfVoice}
                </span>
                {' · '}Last run{' '}
                <span className="font-mono text-[12.5px]">{formatLastRun(lastRun)}</span>
              </p>
            </div>

            <div className="flex min-w-64 flex-1 flex-col gap-1.5 sm:max-w-90">
              <Label htmlFor="brief" className="text-xs text-muted-foreground">
                What&apos;s today about? (optional)
              </Label>
              <Input
                id="brief"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="e.g. announcing our new integration, holiday sale…"
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-5">
            <Label className="text-xs text-muted-foreground">Format</Label>
            <div className="inline-flex w-fit rounded-lg border border-border bg-background p-1">
              {CONTENT_TYPES.map((type) => {
                const meta = CONTENT_TYPE_META[type]
                const Icon = meta.icon
                const active = contentType === type

                return (
                  <button
                    key={type}
                    type="button"
                    disabled={!meta.available || loading}
                    onClick={() => setContentType(type)}
                    title={meta.description}
                    className={cn(
                      'inline-flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-[12.5px] font-medium transition-colors',
                      active
                        ? 'bg-card text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground',
                      !meta.available && 'cursor-not-allowed opacity-50'
                    )}
                  >
                    <Icon className="size-3.5" />
                    {meta.label}
                    {!meta.available && (
                      <span className="text-[10px] font-semibold tracking-wide uppercase">
                        Soon
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-card border border-destructive-border bg-destructive-muted px-5 py-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-card border border-border bg-card"
              >
                <div className="flex h-11.5 items-center border-b border-border-subtle px-4">
                  <div className="shimmer h-5 w-16.5 rounded-full" />
                </div>
                <div className="shimmer aspect-square w-full" />
                <div className="flex flex-col gap-2.25 p-4">
                  <div className="shimmer h-3 rounded-md" />
                  <div className="shimmer h-3 rounded-md" />
                  <div className="shimmer h-3 w-[62%] rounded-md" />
                  <div className="mt-1 flex gap-1.5">
                    <div className="shimmer h-5.5 w-18 rounded-full" />
                    <div className="shimmer h-5.5 w-14.5 rounded-full" />
                  </div>
                </div>
                <div className="flex h-15 items-center border-t border-border-subtle bg-background px-4">
                  <div className="shimmer h-9.5 w-full rounded-[10px]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isEmpty && (
          <div className="mt-5 flex flex-col items-center gap-3.5 rounded-card border-[1.5px] border-dashed border-[#cbd5e1] bg-card px-8 py-18 text-center">
            <span className="flex size-13 items-center justify-center rounded-[14px] bg-accent">
              <SparklesIcon className="size-6 text-primary" strokeWidth={1.8} />
            </span>
            <span className="text-base font-semibold">No drafts yet for today</span>
            <p className="max-w-95 text-[13.5px] text-pretty text-muted-foreground">
              Hit generate and BufferAI will write three caption variations with
              matching visuals from your brand profile.
            </p>
          </div>
        )}

        {!loading && drafts.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {drafts.map((draft, i) => {
              const label = `Draft ${i + 1}`
              const hashtags = draft.hashtags ?? []
              const isScript = draft.content_type === 'video_script'
              const isCarousel = draft.content_type === 'carousel'
              const slides = draft.image_urls ?? []
              // Publish/lightbox only need one representative image.
              const coverImage = isCarousel ? (slides[0] ?? null) : draft.image_url
              const fullText = [
                isScript ? draft.script : null,
                draft.caption,
                hashtags.join(' '),
              ]
                .filter(Boolean)
                .join('\n\n')
              const isEditing = editingId === draft.draft_id
              const isRegenerating = regeneratingId === draft.draft_id

              return (
                <div
                  key={draft.draft_id}
                  className="flex flex-col overflow-hidden rounded-card border border-border bg-card shadow-card transition-[box-shadow,transform] duration-200 [animation:rise_0.3s_ease_both] hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <div className="flex h-11.5 items-center justify-between border-b border-border-subtle px-3.5">
                    <span className="inline-flex h-5.5 items-center rounded-full bg-accent px-2.5 text-[11.5px] font-semibold text-accent-foreground">
                      {label}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Regenerate this variation"
                        onClick={() => handleRegenerate(draft)}
                        disabled={isEditing || isRegenerating || regeneratingId !== null || loading}
                      >
                        {isRegenerating ? (
                          <LoaderCircleIcon className="animate-spin" />
                        ) : (
                          <RefreshCwIcon />
                        )}
                        <span className="sr-only">Regenerate this variation</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Copy caption and hashtags"
                        onClick={() => copy(fullText, 'Caption + hashtags copied')}
                        disabled={isRegenerating}
                      >
                        <CopyIcon />
                        <span className="sr-only">Copy caption and hashtags</span>
                      </Button>
                    </div>
                  </div>

                  {isScript ? (
                    <div className="relative flex h-32 w-full flex-col items-center justify-center gap-1.5 border-b border-border-subtle bg-accent">
                      {isRegenerating && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0f172a]/40 backdrop-blur-[1px]">
                          <LoaderCircleIcon className="size-6 animate-spin text-white" />
                        </div>
                      )}
                      <CONTENT_TYPE_META.video_script.icon className="size-6 text-accent-foreground" strokeWidth={1.6} />
                      <span className="text-xs font-medium text-accent-foreground">
                        Filming script — no cover image
                      </span>
                    </div>
                  ) : isCarousel ? (
                    <div className="relative aspect-square w-full">
                      {isRegenerating && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0f172a]/40 backdrop-blur-[1px]">
                          <LoaderCircleIcon className="size-6 animate-spin text-white" />
                        </div>
                      )}
                      <CarouselViewer
                        images={slides}
                        label={label}
                        onExpand={setLightbox}
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-square w-full overflow-hidden bg-muted">
                      {isRegenerating && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0f172a]/40 backdrop-blur-[1px]">
                          <LoaderCircleIcon className="size-6 animate-spin text-white" />
                        </div>
                      )}
                      {draft.image_url ? (
                        <>
                          <Image
                            src={draft.image_url}
                            alt={label}
                            fill
                            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 45vw, 90vw"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            title="View full size"
                            onClick={() => setLightbox(draft.image_url)}
                            className="absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-[9px] border border-white/35 bg-[#0f172a]/45 text-white backdrop-blur-sm transition-colors hover:bg-[#0f172a]/70"
                          >
                            <ExpandIcon className="size-3.75" />
                            <span className="sr-only">View full size</span>
                          </button>
                          <span className="absolute bottom-2.5 left-2.5 inline-flex h-5.5 items-center rounded-full bg-[#0f172a]/55 px-2.25 text-[10.5px] font-medium tracking-wide text-white backdrop-blur-sm">
                            1:1 · 1080×1080
                          </span>
                        </>
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <span className="text-xs text-muted-foreground">No image</span>
                        </div>
                      )}
                    </div>
                  )}

                  {isEditing ? (
                    <div className="flex flex-1 flex-col gap-3 p-4 pb-3.5">
                      {isScript && (
                        <div className="flex flex-col gap-1">
                          <Label htmlFor={`script-${draft.draft_id}`} className="text-xs text-muted-foreground">
                            Script
                          </Label>
                          <Textarea
                            id={`script-${draft.draft_id}`}
                            value={editScript}
                            onChange={(e) => setEditScript(e.target.value)}
                            className="min-h-40 text-[13px] leading-relaxed"
                            autoFocus
                          />
                        </div>
                      )}
                      <div className="flex flex-col gap-1">
                        <Label htmlFor={`caption-${draft.draft_id}`} className="text-xs text-muted-foreground">
                          {isScript ? 'Caption (for when you upload)' : 'Caption'}
                        </Label>
                        <Textarea
                          id={`caption-${draft.draft_id}`}
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          className="min-h-29.5 text-[13.5px] leading-relaxed"
                          autoFocus={!isScript}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label htmlFor={`hashtags-${draft.draft_id}`} className="text-xs text-muted-foreground">
                          Hashtags
                        </Label>
                        <Input
                          id={`hashtags-${draft.draft_id}`}
                          value={editHashtags}
                          onChange={(e) => setEditHashtags(e.target.value)}
                          placeholder="#devtools #shipfast"
                        />
                        <p className="text-[11px] text-muted-foreground">
                          Separate hashtags with spaces
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col gap-3 p-4 pb-3.5">
                      {isScript && draft.script && (
                        <div className="max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-background p-3">
                          <p className="text-[12.5px] leading-relaxed whitespace-pre-line text-pretty">
                            {draft.script}
                          </p>
                        </div>
                      )}

                      <div className="max-h-29.5 overflow-y-auto pr-1.5">
                        <p className="text-[13.5px] leading-relaxed whitespace-pre-line text-pretty">
                          {draft.caption}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {isScript && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 self-start px-2.5 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => copy(draft.script ?? '', 'Script copied')}
                            disabled={isRegenerating}
                          >
                            <ClipboardCopyIcon className="size-3.25" />
                            Copy Script
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 self-start px-2.5 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => copy(draft.caption ?? '', 'Caption copied', i)}
                          disabled={isRegenerating}
                        >
                          <CopyIcon className="size-3.25" />
                          {copied === i ? 'Copied' : 'Copy Caption'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 self-start px-2.5 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => startEdit(draft)}
                          disabled={isRegenerating}
                        >
                          <PencilIcon className="size-3.25" />
                          Edit
                        </Button>
                      </div>

                      {hashtags.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-3">
                          {hashtags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex h-6 items-center rounded-full border border-border bg-background px-2.5 text-[11.5px] font-medium text-[#475569]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-border-subtle bg-background px-4 py-3">
                    {isEditing ? (
                      <div className="flex gap-2.5">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={cancelEdit}
                          disabled={savingEdit}
                        >
                          <XIcon />
                          Cancel
                        </Button>
                        <Button
                          variant="brand"
                          className="flex-1 font-semibold"
                          onClick={() => saveEdit(draft)}
                          disabled={savingEdit}
                        >
                          {savingEdit ? (
                            <LoaderCircleIcon className="animate-spin" />
                          ) : (
                            <SaveIcon />
                          )}
                          Save
                        </Button>
                      </div>
                    ) : isScript ? (
                      <div className="flex gap-2.5">
                        <Button
                          variant="outline"
                          className="flex-1"
                          disabled={isRegenerating}
                          onClick={() => copy(draft.script ?? '', 'Script copied')}
                        >
                          <ClipboardCopyIcon />
                          Copy Script
                        </Button>
                        <Button
                          variant="brand"
                          className="flex-1 font-semibold"
                          disabled={isRegenerating}
                          onClick={() => setMarkPostedTarget({ id: draft.draft_id, label })}
                        >
                          <CheckIcon />
                          Mark as Posted
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="brand"
                        className="w-full font-semibold"
                        disabled={isRegenerating}
                        onClick={() =>
                          setPublishTarget({
                            id: draft.draft_id,
                            label,
                            caption: draft.caption,
                            imageUrl: coverImage,
                          })
                        }
                      >
                        Select &amp; Continue to Publish
                        <ArrowRightIcon />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {lightbox && (
        <div
          role="presentation"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-70 flex cursor-zoom-out items-center justify-center bg-[#0f172a]/70 p-12 backdrop-blur-md"
        >
          <div className="relative aspect-square w-full max-w-160 overflow-hidden rounded-card shadow-[0_30px_80px_-20px_rgb(0_0_0_/_0.6)] [animation:rise_0.22s_ease_both]">
            <Image src={lightbox} alt="" fill sizes="640px" className="object-cover" />
          </div>
        </div>
      )}

      <PublishModal
        userId={userId}
        target={publishTarget}
        connected={connected}
        onClose={() => setPublishTarget(null)}
      />

      <MarkPostedModal
        userId={userId}
        target={markPostedTarget}
        onClose={() => setMarkPostedTarget(null)}
      />
    </>
  )
}
