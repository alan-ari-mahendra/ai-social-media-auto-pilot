import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'
import { getBrandProfile, getLastRunAt } from '@/app/actions/drafts'
import { getSocialAccounts } from '@/app/actions/social'
import { DraftGenerator } from '@/components/draft-generator'

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const brandProfile = await getBrandProfile(session.userId)
  // Generating needs a profile to write from, so send first-time users there.
  if (!brandProfile) redirect('/dashboard/brand')

  const [lastRunAt, accounts] = await Promise.all([
    getLastRunAt(session.userId),
    getSocialAccounts(session.userId),
  ])

  const connected = accounts
    .filter((account) => account.status === 'connected')
    .map((account) => account.platform)

  return (
    <DraftGenerator
      userId={session.userId}
      brandProfile={brandProfile}
      lastRunAt={lastRunAt}
      connected={connected}
    />
  )
}
