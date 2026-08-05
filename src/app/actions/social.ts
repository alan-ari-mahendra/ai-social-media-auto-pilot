'use server'

import { db } from '@/lib/db'
import { socialAccounts, SOCIAL_PLATFORMS } from '@/lib/schema'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { AccountStatus, SocialPlatform } from '@/lib/schema'

/*
 * STUB BOUNDARY
 * -------------
 * Instagram / Facebook / TikTok OAuth is not implemented. `connectAccount` and
 * `reauthorizeAccount` only flip the locally-stored status so the UI states are
 * reachable — they never invent handles, account ids or token expiries, so any
 * field the real integration would populate stays null and renders as "—".
 *
 * To wire this up for real, replace the bodies below with the provider OAuth
 * redirect + token exchange and persist the returned identity fields.
 */

export type SocialAccountView = {
  platform: SocialPlatform
  status: AccountStatus
  accountHandle: string | null
  accountId: string | null
  pageName: string | null
  accountType: string | null
  tokenExpiresAt: Date | null
  lastPostAt: Date | null
}

function emptyAccount(platform: SocialPlatform): SocialAccountView {
  return {
    platform,
    status: 'disconnected',
    accountHandle: null,
    accountId: null,
    pageName: null,
    accountType: null,
    tokenExpiresAt: null,
    lastPostAt: null,
  }
}

/** Always returns one entry per supported platform, defaulting to disconnected. */
export async function getSocialAccounts(
  userId: number
): Promise<SocialAccountView[]> {
  const rows = await db
    .select()
    .from(socialAccounts)
    .where(eq(socialAccounts.userId, userId))

  return SOCIAL_PLATFORMS.map((platform) => {
    const row = rows.find((r) => r.platform === platform)
    if (!row) return emptyAccount(platform)

    return {
      platform,
      status: (row.status as AccountStatus) ?? 'disconnected',
      accountHandle: row.accountHandle,
      accountId: row.accountId,
      pageName: row.pageName,
      accountType: row.accountType,
      tokenExpiresAt: row.tokenExpiresAt,
      lastPostAt: row.lastPostAt,
    }
  })
}

async function setStatus(
  userId: number,
  platform: SocialPlatform,
  status: AccountStatus
) {
  await db
    .insert(socialAccounts)
    .values({ userId, platform, status })
    .onConflictDoUpdate({
      target: [socialAccounts.userId, socialAccounts.platform],
      set: { status, updatedAt: new Date() },
    })

  revalidatePath('/dashboard/accounts')
}

export type ActionResult = { ok: boolean; message: string }

/** STUB — see the note at the top of this file. */
export async function connectAccount(
  userId: number,
  platform: SocialPlatform
): Promise<ActionResult> {
  await setStatus(userId, platform, 'connected')
  return { ok: true, message: 'Account marked as connected (OAuth not wired up yet)' }
}

/** STUB — see the note at the top of this file. */
export async function reauthorizeAccount(
  userId: number,
  platform: SocialPlatform
): Promise<ActionResult> {
  await setStatus(userId, platform, 'connected')
  return { ok: true, message: 'Account re-authorized (OAuth not wired up yet)' }
}

export async function disconnectAccount(
  userId: number,
  platform: SocialPlatform
): Promise<ActionResult> {
  await db
    .update(socialAccounts)
    .set({
      status: 'disconnected',
      accountHandle: null,
      accountId: null,
      pageName: null,
      accountType: null,
      tokenExpiresAt: null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(socialAccounts.userId, userId), eq(socialAccounts.platform, platform))
    )

  revalidatePath('/dashboard/accounts')
  return { ok: true, message: 'Account disconnected' }
}

/**
 * Calls the n8n connection-test webhook when `N8N_TEST_CONNECTION_URL` is set.
 * Without it, reports honestly that the check has not been configured rather
 * than reporting a success it never verified.
 */
export async function testConnection(
  userId: number,
  platform: SocialPlatform
): Promise<ActionResult> {
  const url = process.env.N8N_TEST_CONNECTION_URL

  if (!url) {
    return {
      ok: false,
      message: 'Connection test not configured — set N8N_TEST_CONNECTION_URL',
    }
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [process.env.N8N_WEBHOOK_HEADER_NAME!]: process.env.N8N_WEBHOOK_SECRET!,
      },
      body: JSON.stringify({ user_id: userId, platform }),
    })

    if (!res.ok) {
      return { ok: false, message: `Connection test failed (${res.status})` }
    }

    return { ok: true, message: 'Connection verified successfully' }
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Connection test failed',
    }
  }
}

export async function testAllConnections(userId: number): Promise<ActionResult> {
  const accounts = await getSocialAccounts(userId)
  const linked = accounts.filter((a) => a.status !== 'disconnected')

  if (linked.length === 0) {
    return { ok: false, message: 'No linked accounts to test' }
  }

  const results = await Promise.all(
    linked.map((a) => testConnection(userId, a.platform))
  )

  const healthy = results.filter((r) => r.ok).length
  const unhealthy = results.length - healthy

  if (healthy === 0) {
    return { ok: false, message: results[0]?.message ?? 'All connection tests failed' }
  }

  return {
    ok: unhealthy === 0,
    message: `Tested ${results.length} — ${healthy} healthy, ${unhealthy} need attention`,
  }
}
