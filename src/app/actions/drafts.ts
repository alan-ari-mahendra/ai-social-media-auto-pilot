'use server'

import { db } from '@/lib/db'
import { brandProfiles, drafts } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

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

export async function getDrafts(userId: number, limit = 30) {
  const { desc } = await import('drizzle-orm')
  const rows = await db
    .select()
    .from(drafts)
    .where(eq(drafts.userId, userId))
    .orderBy(desc(drafts.createdAt))
    .limit(limit)

  return rows.map(row => ({
    ...row,
    hashtags: (() => {
      try { return JSON.parse(row.hashtags ?? '[]') as string[] }
      catch { return [] }
    })(),
  }))
}
