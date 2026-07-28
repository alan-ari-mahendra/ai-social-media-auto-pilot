import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { getBrandProfile } from '@/app/actions/drafts'
import { DashboardClient } from '@/components/dashboard-client'

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const brandProfile = await getBrandProfile(session.userId)

  return <DashboardClient session={session} initialProfile={brandProfile} />
}
