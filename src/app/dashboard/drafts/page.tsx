import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getSession } from '@/lib/session'
import { getDrafts } from '@/app/actions/drafts'
import { Button } from '@/components/ui/button'
import { DraftsList } from '@/components/drafts-list'

export default async function DraftsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const drafts = await getDrafts(session.userId)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="font-semibold">AI Social Media Auto-Pilot</span>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">Back to Dashboard</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Generated Drafts</h1>
            <p className="text-sm text-muted-foreground">
              {drafts.length} draft{drafts.length !== 1 ? 's' : ''} — click card for detail
            </p>
          </div>
          <Link href="/dashboard">
            <Button size="sm">Generate More</Button>
          </Link>
        </div>

        <DraftsList drafts={drafts} />
      </main>
    </div>
  )
}
