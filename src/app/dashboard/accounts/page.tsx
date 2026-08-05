import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'
import { getSocialAccounts } from '@/app/actions/social'
import { SocialAccounts } from '@/components/social-accounts'
import { PageHeader } from '@/components/app-shell'

export default async function SocialAccountsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const accounts = await getSocialAccounts(session.userId)

  return (
    <>
      <PageHeader
        title="Social Accounts"
        subtitle="Connected platforms, tokens and webhook credentials"
      />
      <SocialAccounts
        userId={session.userId}
        accounts={accounts}
        // URL and header name only — N8N_WEBHOOK_SECRET never leaves the server.
        webhookUrl={process.env.N8N_GENERATE_DRAFTS_URL ?? null}
        webhookHeaderName={process.env.N8N_WEBHOOK_HEADER_NAME ?? null}
      />
    </>
  )
}
