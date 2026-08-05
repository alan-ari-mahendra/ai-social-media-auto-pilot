'use server'

import { db } from '@/lib/db'
import { brandProfiles, drafts } from '@/lib/schema'
import { and, count, desc, eq, ilike, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { DraftStatus } from '@/lib/schema'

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
  image_url: string | null
  caption: string
  hashtags: string[]
}

export async function generateDrafts(
  brandProfileId: number,
  userId: number
): Promise<{ drafts: DraftResult[] }> {
  const res = await fetch(process.env.N8N_GENERATE_DRAFTS_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [process.env.N8N_WEBHOOK_HEADER_NAME!]: process.env.N8N_WEBHOOK_SECRET!,
    },
    body: JSON.stringify({ user_id: userId, brand_profile_id: brandProfileId }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.message ?? `n8n error ${res.status}`)
  }

  return res.json()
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
  imageUrl: string | null
  caption: string | null
  hashtags: string[]
  platforms: string[]
  status: string
  scheduledAt: Date | null
  publishedAt: Date | null
  postUrl: string | null
  createdAt: Date
}

function toRow(row: typeof drafts.$inferSelect): DraftRow {
  return {
    id: row.id,
    imageUrl: row.imageUrl,
    caption: row.caption,
    hashtags: parseList(row.hashtags),
    platforms: parseList(row.platforms),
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
