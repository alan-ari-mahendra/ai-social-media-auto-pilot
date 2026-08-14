'use client'

import * as React from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  CopyIcon,
  ExternalLinkIcon,
  RefreshCwIcon,
  SearchIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusPill, type StatusTone } from '@/components/ui/status-pill'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { PlatformBadge } from '@/components/platform-icon'
import { PublishModal, type PublishTarget } from '@/components/publish-modal'
import { MarkPostedModal, type MarkPostedTarget } from '@/components/mark-posted-modal'
import { CarouselViewer } from '@/components/carousel-viewer'
import { CONTENT_TYPE_META } from '@/components/content-type'
import type { DraftRow, DraftStats, DraftsPage } from '@/app/actions/drafts'
import { SOCIAL_PLATFORMS, type SocialPlatform } from '@/lib/schema'
import { cn } from '@/lib/utils'

const FILTERS = ['all', 'draft', 'published', 'scheduled', 'failed'] as const
type Filter = (typeof FILTERS)[number]

const STATUS_TONE: Record<string, StatusTone> = {
  published: 'success',
  scheduled: 'warning',
  failed: 'danger',
  draft: 'neutral',
}

const STAT_DOT: Record<string, string> = {
  total: 'bg-primary',
  published: 'bg-success',
  scheduled: 'bg-warning',
  failed: 'bg-[#ef4444]',
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(date: Date) {
  return new Date(date).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ContentHistory({
  userId,
  stats,
  page,
  filter,
  search,
  connected,
}: {
  userId: number
  stats: DraftStats
  page: DraftsPage
  filter: Filter
  search: string
  connected: SocialPlatform[]
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const toast = useToast()
  const [term, setTerm] = React.useState(search)
  const [selected, setSelected] = React.useState<DraftRow | null>(null)
  const [publishTarget, setPublishTarget] = React.useState<PublishTarget | null>(null)
  const [markPostedTarget, setMarkPostedTarget] = React.useState<MarkPostedTarget | null>(null)

  const navigate = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === '') params.delete(key)
        else params.set(key, value)
      }

      const query = params.toString()
      router.replace(query ? `/dashboard/history?${query}` : '/dashboard/history')
    },
    [router, searchParams]
  )

  // Debounce search so each keystroke doesn't fire a query.
  React.useEffect(() => {
    if (term === search) return

    const id = setTimeout(() => navigate({ q: term || null, page: null }), 350)
    return () => clearTimeout(id)
  }, [term, search, navigate])

  async function copyCaption(caption: string | null) {
    try {
      await navigator.clipboard.writeText(caption ?? '')
      toast('Caption copied')
    } catch {
      toast('Could not copy to clipboard', 'error')
    }
  }

  const statCards = [
    { key: 'total', label: 'Total posts', value: stats.total },
    { key: 'published', label: 'Published', value: stats.published },
    { key: 'scheduled', label: 'Scheduled', value: stats.scheduled },
    { key: 'failed', label: 'Failed', value: stats.failed },
  ]

  const from = page.total === 0 ? 0 : (page.page - 1) * page.pageSize + 1
  const to = Math.min(page.page * page.pageSize, page.total)

  return (
    <div className="px-5 pt-7 pb-12 sm:px-8">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.key}
            className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-card px-4.5 py-4 shadow-card"
          >
            <span className="text-xs font-medium text-muted-foreground">
              {stat.label}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[26px] leading-none font-semibold tracking-tight">
                {stat.value}
              </span>
              <span className={cn('size-2 rounded-full', STAT_DOT[stat.key])} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-card border border-border bg-card shadow-card">
        <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle px-5 py-4">
          <div className="relative min-w-0 flex-1 basis-65 sm:flex-none">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.75 -translate-y-1/2 text-[#94a3b8]" />
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search captions or hashtags"
              aria-label="Search captions or hashtags"
              className="h-9.5 pl-8.5 text-[13px]"
            />
          </div>
          <div className="ml-auto flex flex-1 basis-80 flex-wrap justify-end gap-2">
            {FILTERS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => navigate({ status: option === 'all' ? null : option, page: null })}
                aria-pressed={filter === option}
                className={cn(
                  'inline-flex h-9.5 items-center rounded-lg border px-3.5 text-[12.5px] capitalize transition-colors',
                  filter === option
                    ? 'border-accent-border bg-accent font-semibold text-accent-foreground'
                    : 'border-border bg-card font-medium text-[#475569] hover:bg-background'
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-215 border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background">
                {['Date & time', 'Image', 'Caption', 'Platforms', 'Status'].map(
                  (heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-3 py-2.75 text-[11px] font-semibold tracking-[0.04em] text-muted-foreground uppercase first:pl-5"
                    >
                      {heading}
                    </th>
                  )
                )}
                <th
                  scope="col"
                  className="px-3 py-2.75 pr-5 text-right text-[11px] font-semibold tracking-[0.04em] text-muted-foreground uppercase"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {page.rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                      {search || filter !== 'all'
                        ? 'No posts match this filter.'
                        : 'No drafts yet — generate some on the Daily Generator.'}
                    </p>
                  </td>
                </tr>
              )}

              {page.rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelected(row)}
                  className="cursor-pointer border-b border-border-subtle transition-colors hover:bg-[#fafbfc]"
                >
                  <td className="w-32.5 px-3 py-3 pl-5 align-middle">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[13px] font-medium whitespace-nowrap">
                        {formatDate(row.scheduledAt ?? row.publishedAt ?? row.createdAt)}
                      </span>
                      <span className="font-mono text-[11.5px] text-muted-foreground">
                        {formatTime(row.scheduledAt ?? row.publishedAt ?? row.createdAt)}
                      </span>
                    </div>
                  </td>
                  <td className="w-13 px-3 py-3 align-middle">
                    <div className="relative flex size-11 items-center justify-center overflow-hidden rounded-[10px] bg-muted">
                      {(() => {
                        const cover =
                          row.contentType === 'carousel' ? row.imageUrls[0] : row.imageUrl

                        if (cover) {
                          return (
                            <>
                              <Image
                                src={cover}
                                alt=""
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                              {row.contentType === 'carousel' && row.imageUrls.length > 1 && (
                                <span className="absolute right-0.5 bottom-0.5 rounded bg-[#0f172a]/70 px-1 text-[9px] font-semibold text-white">
                                  ×{row.imageUrls.length}
                                </span>
                              )}
                            </>
                          )
                        }

                        if (row.contentType === 'video_script') {
                          return (
                            <CONTENT_TYPE_META.video_script.icon
                              className="size-4.5 text-muted-foreground"
                              strokeWidth={1.6}
                            />
                          )
                        }

                        return null
                      })()}
                    </div>
                  </td>
                  <td className="max-w-0 px-3 py-3 align-middle">
                    <span className="block truncate text-[13px] text-[#334155]">
                      {row.caption ?? '—'}
                    </span>
                  </td>
                  <td className="w-26 px-3 py-3 align-middle">
                    <div className="flex gap-1.5">
                      {row.platforms
                        .filter((p): p is SocialPlatform =>
                          SOCIAL_PLATFORMS.includes(p as SocialPlatform)
                        )
                        .map((platform) => (
                          <PlatformBadge
                            key={platform}
                            platform={platform}
                            className="size-6"
                          />
                        ))}
                      {row.platforms.length === 0 && (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                  </td>
                  <td className="w-28 px-3 py-3 align-middle">
                    <StatusPill tone={STATUS_TONE[row.status] ?? 'neutral'}>
                      <span className="capitalize">{row.status}</span>
                    </StatusPill>
                  </td>
                  <td
                    className="w-28 px-3 py-3 pr-5 align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        title={row.postUrl ? 'View post' : 'No published post URL'}
                        disabled={!row.postUrl}
                        render={row.postUrl ? <a href={row.postUrl} target="_blank" rel="noopener noreferrer" /> : undefined}
                      >
                        <ExternalLinkIcon />
                        <span className="sr-only">View post</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        title="Copy caption"
                        onClick={() => copyCaption(row.caption)}
                      >
                        <CopyIcon />
                        <span className="sr-only">Copy caption</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        title={
                          row.contentType === 'video_script'
                            ? 'Mark as posted'
                            : 'Publish or re-schedule this draft'
                        }
                        onClick={() =>
                          row.contentType === 'video_script'
                            ? setMarkPostedTarget({ id: row.id, label: `Draft #${row.id}` })
                            : setPublishTarget({
                                id: row.id,
                                label: `Draft #${row.id}`,
                                caption: row.caption,
                                imageUrl:
                                  row.contentType === 'carousel'
                                    ? (row.imageUrls[0] ?? null)
                                    : row.imageUrl,
                              })
                        }
                      >
                        <RefreshCwIcon />
                        <span className="sr-only">Publish or re-schedule</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <span className="text-[12.5px] text-muted-foreground">
            {page.total === 0
              ? 'No posts'
              : `Showing ${from}–${to} of ${page.total} posts`}
          </span>
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={page.page <= 1}
              onClick={() => navigate({ page: String(page.page - 1) })}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page.page >= page.pageCount}
              onClick={() => navigate({ page: String(page.page + 1) })}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-3 pr-6">
              <span>Draft #{selected?.id}</span>
              {selected && (
                <span className="text-xs font-normal text-muted-foreground">
                  {formatDate(selected.createdAt)}
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="sr-only">Draft detail</DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="flex flex-col gap-4">
              {selected.contentType === 'video_script' ? (
                <div className="max-h-64 overflow-y-auto rounded-lg border border-border-subtle bg-background p-3.5">
                  <p className="text-[13px] leading-relaxed whitespace-pre-line">
                    {selected.script || 'No script recorded.'}
                  </p>
                </div>
              ) : selected.contentType === 'carousel' ? (
                <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                  <CarouselViewer images={selected.imageUrls} label={`Draft #${selected.id}`} />
                </div>
              ) : (
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
                  {selected.imageUrl ? (
                    <Image
                      src={selected.imageUrl}
                      alt=""
                      fill
                      sizes="480px"
                      className="object-contain"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <span className="text-xs text-muted-foreground">No image</span>
                    </div>
                  )}
                </div>
              )}

              <p className="text-sm leading-relaxed whitespace-pre-line">
                {selected.caption}
              </p>

              {selected.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.hashtags.map((tag) => (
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
        </DialogContent>
      </Dialog>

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
    </div>
  )
}
