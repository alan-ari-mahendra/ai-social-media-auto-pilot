'use server'

import { db } from '@/lib/db'
import { drafts, socialAccounts } from '@/lib/schema'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { SocialPlatform } from '@/lib/schema'

/*
 * STUB BOUNDARY
 * -------------
 * Immediate publishing is delegated to an n8n workflow behind `N8N_PUBLISH_URL`.
 * Until that variable is set, `publishDraft` reports that publishing is not
 * configured instead of marking rows published it never actually posted.
 *
 * Scheduling needs no external call — it only records the intent locally, so it
 * works today and an n8n cron can pick scheduled rows up.
 */

export type PublishLogEntry = {
  platform: SocialPlatform
  state: 'queued' | 'done' | 'failed'
  message: string
}

export type PublishResult = {
  ok: boolean
  message: string
  logs: PublishLogEntry[]
}

async function connectedPlatforms(userId: number): Promise<SocialPlatform[]> {
  const rows = await db
    .select({ platform: socialAccounts.platform })
    .from(socialAccounts)
    .where(
      and(eq(socialAccounts.userId, userId), eq(socialAccounts.status, 'connected'))
    )

  return rows.map((r) => r.platform as SocialPlatform)
}

function revalidate() {
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/history')
}

export async function publishDraft(
  userId: number,
  draftId: number,
  platforms: SocialPlatform[],
  scheduledAt?: string
): Promise<PublishResult> {
  if (platforms.length === 0) {
    return { ok: false, message: 'Pick at least one platform', logs: [] }
  }

  const connected = await connectedPlatforms(userId)
  const unconnected = platforms.filter((p) => !connected.includes(p))

  if (unconnected.length > 0) {
    return {
      ok: false,
      message: `Not connected: ${unconnected.join(', ')}`,
      logs: platforms.map((platform) => ({
        platform,
        state: unconnected.includes(platform) ? 'failed' : 'queued',
        message: unconnected.includes(platform)
          ? 'account not connected'
          : 'waiting for n8n',
      })),
    }
  }

  const payload = JSON.stringify(platforms)

  // Scheduling is purely a local record of intent — no external call needed.
  if (scheduledAt) {
    const when = new Date(scheduledAt)

    if (Number.isNaN(when.getTime())) {
      return { ok: false, message: 'Invalid schedule date', logs: [] }
    }

    await db
      .update(drafts)
      .set({ status: 'scheduled', scheduledAt: when, platforms: payload })
      .where(and(eq(drafts.id, draftId), eq(drafts.userId, userId)))

    revalidate()

    return {
      ok: true,
      message: 'Post scheduled',
      logs: platforms.map((platform) => ({
        platform,
        state: 'queued',
        message: 'scheduled for ' + when.toISOString(),
      })),
    }
  }

  const url = process.env.N8N_PUBLISH_URL

  if (!url) {
    return {
      ok: false,
      message: 'Publishing not configured — set N8N_PUBLISH_URL',
      logs: platforms.map((platform) => ({
        platform,
        state: 'failed',
        message: 'no publish webhook configured',
      })),
    }
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [process.env.N8N_WEBHOOK_HEADER_NAME!]: process.env.N8N_WEBHOOK_SECRET!,
      },
      body: JSON.stringify({
        user_id: userId,
        draft_id: draftId,
        platforms,
      }),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const message = body?.message ?? `n8n error ${res.status}`

      await db
        .update(drafts)
        .set({ status: 'failed', platforms: payload })
        .where(and(eq(drafts.id, draftId), eq(drafts.userId, userId)))

      revalidate()

      return {
        ok: false,
        message,
        logs: platforms.map((platform) => ({
          platform,
          state: 'failed',
          message,
        })),
      }
    }

    const body = (await res.json().catch(() => ({}))) as {
      post_url?: string
      results?: { platform: SocialPlatform; ok: boolean; message?: string }[]
    }

    await db
      .update(drafts)
      .set({
        status: 'published',
        platforms: payload,
        publishedAt: new Date(),
        postUrl: body.post_url ?? null,
      })
      .where(and(eq(drafts.id, draftId), eq(drafts.userId, userId)))

    revalidate()

    return {
      ok: true,
      message: 'Content successfully published!',
      logs: platforms.map((platform) => {
        const result = body.results?.find((r) => r.platform === platform)
        return {
          platform,
          state: result && !result.ok ? 'failed' : 'done',
          message: result?.message ?? 'posted successfully',
        }
      }),
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Publishing failed'

    return {
      ok: false,
      message,
      logs: platforms.map((platform) => ({
        platform,
        state: 'failed',
        message,
      })),
    }
  }
}
