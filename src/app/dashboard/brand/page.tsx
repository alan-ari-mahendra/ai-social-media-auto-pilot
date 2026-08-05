import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'
import { getBrandProfile } from '@/app/actions/drafts'
import { BrandProfileForm } from '@/components/brand-profile-form'
import { PageHeader } from '@/components/app-shell'

export default async function BrandProfilePage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const brandProfile = await getBrandProfile(session.userId)

  return (
    <>
      <PageHeader
        title="Brand Profile"
        subtitle="The rules every generated draft is built on"
      />
      <BrandProfileForm userId={session.userId} existing={brandProfile} />
    </>
  )
}
