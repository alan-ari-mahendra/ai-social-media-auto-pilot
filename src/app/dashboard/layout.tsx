import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

import { getSession } from '@/lib/session'
import { getBrandProfile } from '@/app/actions/drafts'
import { AppShell, COLLAPSE_COOKIE } from '@/components/app-shell'
import { ToastProvider } from '@/components/ui/toast'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect('/login')

  const [profile, cookieStore] = await Promise.all([
    getBrandProfile(session.userId),
    cookies(),
  ])

  return (
    <ToastProvider>
      <AppShell
        userName={session.name}
        brandLabel={profile?.brandName || profile?.niche || null}
        n8nConfigured={Boolean(process.env.N8N_GENERATE_DRAFTS_URL)}
        defaultCollapsed={cookieStore.get(COLLAPSE_COOKIE)?.value === 'collapsed'}
      >
        {children}
      </AppShell>
    </ToastProvider>
  )
}
