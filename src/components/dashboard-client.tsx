'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BrandProfileForm } from '@/components/brand-profile-form'
import { DraftGenerator } from '@/components/draft-generator'
import { logout } from '@/app/actions/auth'
import type { BrandProfile } from '@/lib/schema'
import type { SessionPayload } from '@/lib/session'

type Props = {
  session: SessionPayload
  initialProfile: BrandProfile | null
}

export function DashboardClient({ session, initialProfile }: Props) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(!initialProfile)
  const [profile, setProfile] = useState(initialProfile)

  function handleSaved() {
    setShowForm(false)
    router.refresh()
  }

  // After router.refresh(), server re-renders and passes updated initialProfile.
  // Sync local state when prop changes.
  if (initialProfile && !profile) setProfile(initialProfile)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="font-semibold">AI Social Media Auto-Pilot</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{session.name}</span>
            <Link href="/dashboard/drafts">
              <Button variant="outline" size="sm">View Drafts</Button>
            </Link>
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm">Sign out</Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 flex flex-col items-center gap-8">
        {showForm || !profile ? (
          <BrandProfileForm
            userId={session.userId}
            existing={profile}
            onSaved={handleSaved}
          />
        ) : (
          <DraftGenerator
            userId={session.userId}
            brandProfile={profile}
            onEditProfile={() => setShowForm(true)}
          />
        )}
      </main>
    </div>
  )
}
