'use server'

import { db } from '@/lib/db'
import { brandProfiles, drafts } from '@/lib/schema'
import { and, count, desc, eq, ilike, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { ContentType, DraftStatus, SocialPlatform } from '@/lib/schema'

export async function getBrandProfile(userId: number) {
  const rows = await db
    .select()
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, userId))
    .limit(1)
  return rows[0] ?? null
}

export async function saveBrandProfile(
  userId: number,
  data: {
    brandName: string
    niche: string
    toneOfVoice: string
    targetAudience: string
    visualPreference: string
  }
) {
  const existing = await getBrandProfile(userId)

  if (existing) {
    await db
      .update(brandProfiles)
      .set({ ...data })
      .where(eq(brandProfiles.userId, userId))
  } else {
    await db.insert(brandProfiles).values({ userId, ...data })
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/brand')
}

export type DraftResult = {
  draft_id: number
  content_type: ContentType
  // Populated for 'single_image'.
  image_url: string | null
  // Populated for 'carousel' — one caption covers every slide, no per-slide text.
  image_urls: string[] | null
  caption: string
  hashtags: string[]
  // Only present when content_type is 'video_script'.
  script: string | null
}

export async function generateDrafts(
  brandProfileId: number,
  userId: number,
  contentType: ContentType,
  brief?: string
): Promise<{ drafts: DraftResult[] }> {
  const res = await fetch(process.env.N8N_GENERATE_DRAFTS_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [process.env.N8N_WEBHOOK_HEADER_NAME!]: process.env.N8N_WEBHOOK_SECRET!,
    },
    body: JSON.stringify({
      user_id: userId,
      brand_profile_id: brandProfileId,
      content_type: contentType,
      ...(brief ? { brief } : {}),
    }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.message ?? `n8n error ${res.status}`)
  }

  return res.json()
}

/*
 * STUB BOUNDARY
 * -------------
 * Reroll a single variation instead of the whole batch. This calls the same
 * n8n webhook with `count: 1` and `replace_draft_id`, and expects exactly one
 * draft back — n8n's workflow needs to branch on `count` to honor that. If it
 * doesn't, this throws instead of silently returning the wrong thing.
 */
export async function regenerateDraft(
  brandProfileId: number,
  userId: number,
  replaceDraftId: number,
  contentType: ContentType,
  brief?: string
): Promise<DraftResult> {
  const res = await fetch(process.env.N8N_GENERATE_DRAFTS_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [process.env.N8N_WEBHOOK_HEADER_NAME!]: process.env.N8N_WEBHOOK_SECRET!,
    },
    body: JSON.stringify({
      user_id: userId,
      brand_profile_id: brandProfileId,
      content_type: contentType,
      count: 1,
      replace_draft_id: replaceDraftId,
      ...(brief ? { brief } : {}),
    }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.message ?? `n8n error ${res.status}`)
  }

  const body = (await res.json()) as { drafts?: DraftResult[] }
  const draft = body.drafts?.[0]

  if (!draft) {
    throw new Error('n8n did not return a replacement draft')
  }

  return draft
}

/** Persists caption/hashtag/script edits made before publishing. */
export async function updateDraft(
  userId: number,
  draftId: number,
  data: { caption: string; hashtags: string[]; script?: string }
) {
  await db
    .update(drafts)
    .set({
      caption: data.caption,
      hashtags: JSON.stringify(data.hashtags),
      ...(data.script !== undefined ? { script: data.script } : {}),
    })
    .where(and(eq(drafts.id, draftId), eq(drafts.userId, userId)))

  revalidatePath('/dashboard')
}

/**
 * Records a draft as posted outside the app — the path for video scripts,
 * which are filmed and uploaded manually since there's no video file here to
 * hand off to n8n. Skips the publish webhook entirely and writes the outcome
 * directly.
 */
export async function markDraftPosted(
  userId: number,
  draftId: number,
  data: { platforms: SocialPlatform[]; postUrl?: string; publishedAt?: string }
) {
  const publishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date()

  if (Number.isNaN(publishedAt.getTime())) {
    throw new Error('Invalid published date')
  }

  await db
    .update(drafts)
    .set({
      status: 'published',
      platforms: JSON.stringify(data.platforms),
      postUrl: data.postUrl || null,
      publishedAt,
    })
    .where(and(eq(drafts.id, draftId), eq(drafts.userId, userId)))

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/history')
}

/** hashtags and platforms are both stored as JSON-stringified arrays of text. */
function parseList(value: string | null): string[] {
  try {
    const parsed = JSON.parse(value ?? '[]')
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export type DraftRow = {
  id: number
  contentType: ContentType
  imageUrl: string | null
  imageUrls: string[]
  caption: string | null
  hashtags: string[]
  platforms: string[]
  script: string | null
  status: string
  scheduledAt: Date | null
  publishedAt: Date | null
  postUrl: string | null
  createdAt: Date
}

function toRow(row: typeof drafts.$inferSelect): DraftRow {
  return {
    id: row.id,
    contentType: (row.contentType as ContentType) ?? 'single_image',
    imageUrl: row.imageUrl,
    imageUrls: parseList(row.imageUrls),
    caption: row.caption,
    hashtags: parseList(row.hashtags),
    platforms: parseList(row.platforms),
    script: row.script,
    status: row.status,
    scheduledAt: row.scheduledAt,
    publishedAt: row.publishedAt,
    postUrl: row.postUrl,
    createdAt: row.createdAt,
  }
}

/** Timestamp of the most recent draft, shown as "Last run" on the generator. */
export async function getLastRunAt(userId: number): Promise<Date | null> {
  const rows = await db
    .select({ createdAt: drafts.createdAt })
    .from(drafts)
    .where(eq(drafts.userId, userId))
    .orderBy(desc(drafts.createdAt))
    .limit(1)

  return rows[0]?.createdAt ?? null
}

export type DraftStats = {
  total: number
  published: number
  scheduled: number
  failed: number
}

export async function getDraftStats(userId: number): Promise<DraftStats> {
  const rows = await db
    .select({ status: drafts.status, value: count() })
    .from(drafts)
    .where(eq(drafts.userId, userId))
    .groupBy(drafts.status)

  const stats: DraftStats = { total: 0, published: 0, scheduled: 0, failed: 0 }

  for (const row of rows) {
    stats.total += row.value
    if (row.status === 'published') stats.published = row.value
    if (row.status === 'scheduled') stats.scheduled = row.value
    if (row.status === 'failed') stats.failed = row.value
  }

  return stats
}

export type DraftsPage = {
  rows: DraftRow[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export async function getDraftsPage(
  userId: number,
  options: {
    status?: DraftStatus | 'all'
    search?: string
    page?: number
    pageSize?: number
  } = {}
): Promise<DraftsPage> {
  const pageSize = options.pageSize ?? 10
  const page = Math.max(1, options.page ?? 1)

  const filters = [eq(drafts.userId, userId)]

  if (options.status && options.status !== 'all') {
    filters.push(eq(drafts.status, options.status))
  }

  const search = options.search?.trim()
  if (search) {
    const term = `%${search}%`
    const matches = or(ilike(drafts.caption, term), ilike(drafts.hashtags, term))
    if (matches) filters.push(matches)
  }

  const where = and(...filters)

  const [totalRow] = await db.select({ value: count() }).from(drafts).where(where)

  const total = totalRow?.value ?? 0

  const rows = await db
    .select()
    .from(drafts)
    .where(where)
    .orderBy(desc(drafts.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  return {
    rows: rows.map(toRow),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  }
}
