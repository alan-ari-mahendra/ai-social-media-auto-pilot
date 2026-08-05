'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  LoaderCircleIcon,
  PlugIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  UnplugIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StatusPill, type StatusTone } from '@/components/ui/status-pill'
import { useToast } from '@/components/ui/toast'
import { PLATFORM_META, PlatformIcon } from '@/components/platform-icon'
import {
  connectAccount,
  disconnectAccount,
  reauthorizeAccount,
  testAllConnections,
  testConnection,
  type SocialAccountView,
} from '@/app/actions/social'
import type { SocialPlatform } from '@/lib/schema'
import { cn } from '@/lib/utils'

const STATUS_LABEL: Record<SocialAccountView['status'], { text: string; tone: StatusTone }> =
  {
    connected: { text: 'Connected', tone: 'success' },
    disconnected: { text: 'Not Connected', tone: 'neutral' },
    expired: { text: 'Action Required', tone: 'warning' },
  }

const CONNECT_COPY: Record<SocialPlatform, string> = {
  instagram:
    'No Instagram account linked. Connect a Business or Creator account to publish automatically.',
  facebook:
    'No Page linked. Connect a Facebook Page you manage to publish automatically.',
  tiktok:
    'No TikTok account linked. Connect a Creator or Business account to publish video drafts.',
}

function formatDate(date: Date | null) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function tokenSummary(expiresAt: Date | null) {
  if (!expiresAt) return { text: '—', className: 'text-foreground' }

  const days = Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )

  if (days <= 0) {
    return {
      text: `Expired ${formatDate(expiresAt)}`,
      className: 'text-warning-foreground',
    }
  }

  return {
    text: `Token valid for ${days} day${days === 1 ? '' : 's'}`,
    className: 'text-success-foreground',
  }
}

function facts(account: SocialAccountView) {
  const token = tokenSummary(account.tokenExpiresAt)

  if (account.platform === 'facebook') {
    return [
      { label: 'CONNECTED PAGE', value: account.pageName ?? '—' },
      { label: 'PAGE ID', value: account.accountId ?? '—', mono: true },
      { label: 'TOKEN EXPIRY', value: token.text, className: token.className },
    ]
  }

  if (account.platform === 'tiktok') {
    return [
      { label: 'USERNAME', value: account.accountHandle ?? '—', mono: true },
      { label: 'TOKEN STATUS', value: token.text, className: token.className },
      {
        label: 'LAST SUCCESSFUL POST',
        value: formatDate(account.lastPostAt) ?? '—',
      },
    ]
  }

  return [
    { label: 'CONNECTED ACCOUNT', value: account.accountHandle ?? '—', mono: true },
    { label: 'ACCOUNT ID', value: account.accountId ?? '—', mono: true },
    { label: 'TOKEN EXPIRY', value: token.text, className: token.className },
  ]
}

export function SocialAccounts({
  userId,
  accounts,
  webhookUrl,
  webhookHeaderName,
}: {
  userId: number
  accounts: SocialAccountView[]
  webhookUrl: string | null
  webhookHeaderName: string | null
}) {
  const router = useRouter()
  const toast = useToast()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [advancedOpen, setAdvancedOpen] = React.useState(false)

  async function run(key: string, action: () => Promise<{ ok: boolean; message: string }>) {
    if (busy) return
    setBusy(key)

    try {
      const result = await action()
      toast(result.message, result.ok ? 'success' : 'error')
      router.refresh()
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Something went wrong', 'error')
    } finally {
      setBusy(null)
    }
  }

  const configured = Boolean(webhookUrl)

  return (
    <div className="max-w-280 px-5 pt-7 pb-12 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-1.25">
          <h2 className="text-xl font-semibold tracking-tight">
            Social Media Connections
          </h2>
          <p className="text-[13.5px] text-pretty text-muted-foreground">
            Link your social media accounts to enable automated posting via n8n.
          </p>
        </div>
        <Button
          variant="brand"
          className="font-semibold"
          disabled={busy !== null}
          onClick={() => run('all:test', () => testAllConnections(userId))}
        >
          {busy === 'all:test' ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <RefreshCwIcon />
          )}
          {busy === 'all:test' ? 'Testing…' : 'Test All Connections'}
        </Button>
      </div>

      <div className="mt-5.5 flex flex-col gap-4">
        {accounts.map((account) => {
          const meta = PLATFORM_META[account.platform]
          const status = STATUS_LABEL[account.status]
          const isLinked = account.status !== 'disconnected'
          const identity =
            account.accountHandle ?? account.pageName ?? null

          return (
            <div
              key={account.platform}
              className="overflow-hidden rounded-card border border-border bg-card shadow-card"
            >
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3 border-b border-border-subtle px-5 py-4.5">
                <span
                  className={cn(
                    'inline-flex size-9.5 shrink-0 items-center justify-center rounded-[11px]',
                    meta.badgeClass
                  )}
                >
                  <PlatformIcon platform={account.platform} className="size-4.75" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.75">
                  <span className="text-[15px] font-semibold">{meta.name}</span>
                  <span className="text-[12.5px] text-muted-foreground">
                    {meta.description}
                  </span>
                </div>
                <StatusPill tone={status.tone}>{status.text}</StatusPill>
                {isLinked && identity && (
                  <div className="flex items-center gap-2 border-l border-border-subtle pl-3">
                    <span className="font-mono text-[12.5px] whitespace-nowrap text-[#334155]">
                      {identity}
                    </span>
                  </div>
                )}
              </div>

              {account.status === 'expired' && (
                <div className="flex flex-col gap-3.5 px-5 py-4.5">
                  <div className="flex items-start gap-2.75 rounded-[11px] border border-warning-border bg-warning-muted px-3.5 py-3.25">
                    <TriangleAlertIcon className="mt-px size-4 shrink-0 text-warning-foreground" />
                    <div className="flex flex-col gap-0.75">
                      <span className="text-[13px] font-semibold text-[#854d0e]">
                        Token expired — please re-authorize
                      </span>
                      <span className="text-[12.5px] text-warning-foreground">
                        Scheduled {meta.name} posts will fail until this account is
                        reconnected.
                      </span>
                    </div>
                  </div>
                  <FactGrid items={facts(account)} />
                </div>
              )}

              {account.status === 'connected' && (
                <div className="px-5 py-4.5">
                  <FactGrid items={facts(account)} />
                </div>
              )}

              {isLinked && (
                <div className="flex flex-wrap gap-2.5 border-t border-border-subtle bg-background px-5 py-3.5">
                  {account.status === 'expired' ? (
                    <Button
                      disabled={busy !== null}
                      onClick={() =>
                        run(`${account.platform}:reauth`, () =>
                          reauthorizeAccount(userId, account.platform)
                        )
                      }
                    >
                      {busy === `${account.platform}:reauth` ? (
                        <LoaderCircleIcon className="animate-spin" />
                      ) : (
                        <RefreshCwIcon />
                      )}
                      {busy === `${account.platform}:reauth`
                        ? 'Re-authorizing…'
                        : `Re-authorize ${meta.name}`}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() =>
                        run(`${account.platform}:test`, () =>
                          testConnection(userId, account.platform)
                        )
                      }
                    >
                      {busy === `${account.platform}:test` ? (
                        <LoaderCircleIcon className="animate-spin" />
                      ) : (
                        <RefreshCwIcon />
                      )}
                      {busy === `${account.platform}:test`
                        ? 'Testing…'
                        : 'Test Connection'}
                    </Button>
                  )}

                  <Button
                    variant="destructive-outline"
                    size="sm"
                    className="ml-auto"
                    disabled={busy !== null}
                    onClick={() =>
                      run(`${account.platform}:disconnect`, () =>
                        disconnectAccount(userId, account.platform)
                      )
                    }
                  >
                    {busy === `${account.platform}:disconnect` ? (
                      <LoaderCircleIcon className="animate-spin" />
                    ) : (
                      <UnplugIcon />
                    )}
                    Disconnect
                  </Button>
                </div>
              )}

              {account.status === 'disconnected' && (
                <div className="flex flex-wrap items-center gap-3.5 p-5">
                  <p className="min-w-50 flex-1 text-[13.5px] text-muted-foreground">
                    {CONNECT_COPY[account.platform]}
                  </p>
                  <Button
                    disabled={busy !== null}
                    className={cn('shadow-none', meta.buttonClass)}
                    onClick={() =>
                      run(`${account.platform}:connect`, () =>
                        connectAccount(userId, account.platform)
                      )
                    }
                  >
                    {busy === `${account.platform}:connect` ? (
                      <LoaderCircleIcon className="animate-spin" />
                    ) : (
                      <PlugIcon />
                    )}
                    {busy === `${account.platform}:connect`
                      ? 'Connecting…'
                      : `Connect ${meta.name}`}
                  </Button>
                </div>
              )}
            </div>
          )
        })}

        <div className="overflow-hidden rounded-card border border-border bg-card shadow-card">
          <button
            type="button"
            onClick={() => setAdvancedOpen((open) => !open)}
            aria-expanded={advancedOpen}
            className="flex w-full items-center gap-3 px-5 py-4.5 text-left transition-colors hover:bg-[#fafbfc]"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-accent text-accent-foreground">
              <PlugIcon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.75">
              <span className="text-[15px] font-semibold">
                n8n Webhook &amp; API Credentials
              </span>
              <span className="text-[12.5px] text-muted-foreground">
                For manual setup and testing
              </span>
            </span>
            <StatusPill tone={configured ? 'success' : 'neutral'} dot={false}>
              {configured ? 'Production / Healthy' : 'Not configured'}
            </StatusPill>
            {advancedOpen ? (
              <ChevronUpIcon className="size-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
            )}
          </button>

          {advancedOpen && (
            <div className="flex flex-col gap-4.5 border-t border-border-subtle px-5 pt-4.5 pb-5">
              <div className="flex flex-col gap-1.75">
                <Label htmlFor="webhook-url" className="text-[13px]">
                  n8n Trigger Webhook URL
                </Label>
                <div className="flex flex-wrap gap-2">
                  <Input
                    id="webhook-url"
                    readOnly
                    value={webhookUrl ?? 'Not configured'}
                    className="min-w-0 flex-1 basis-65 font-mono text-[12.5px] text-[#475569]"
                  />
                  <Button
                    variant="brand"
                    className="font-semibold"
                    disabled={!webhookUrl}
                    onClick={async () => {
                      if (!webhookUrl) return
                      try {
                        await navigator.clipboard.writeText(webhookUrl)
                        toast('Webhook URL copied')
                      } catch {
                        toast('Could not copy to clipboard', 'error')
                      }
                    }}
                  >
                    <CopyIcon />
                    Copy URL
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4.5">
                <div className="flex flex-1 basis-50 flex-col gap-1.75">
                  <Label className="text-[13px]">API Environment Status</Label>
                  <div
                    className={cn(
                      'flex h-10 w-fit items-center gap-2 rounded-lg border px-3.5',
                      configured
                        ? 'border-success-border bg-success-muted'
                        : 'border-border bg-muted'
                    )}
                  >
                    <span
                      className={cn(
                        'size-1.75 rounded-full',
                        configured
                          ? 'animate-[pulse-dot_2.2s_ease-in-out_infinite] bg-success'
                          : 'bg-[#94a3b8]'
                      )}
                    />
                    <span
                      className={cn(
                        'text-[13px] font-semibold whitespace-nowrap',
                        configured
                          ? 'text-success-foreground'
                          : 'text-muted-foreground'
                      )}
                    >
                      {configured ? 'Production / Healthy' : 'Not configured'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 basis-50 flex-col gap-1.75">
                  <Label htmlFor="webhook-header" className="text-[13px]">
                    Webhook header name
                  </Label>
                  <Input
                    id="webhook-header"
                    readOnly
                    value={webhookHeaderName ?? 'Not configured'}
                    className="font-mono text-[12.5px] text-[#475569]"
                  />
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                The webhook secret is never sent to the browser — it stays in your
                server environment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FactGrid({
  items,
}: {
  items: { label: string; value: string; mono?: boolean; className?: string }[]
}) {
  return (
    <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-1.25">
          <span className="text-[11px] font-semibold tracking-[0.04em] text-muted-foreground">
            {item.label}
          </span>
          <span
            className={cn(
              'text-[13.5px] font-medium',
              item.mono && 'font-mono text-[13px] text-[#334155]',
              item.className
            )}
          >
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}
