import { redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getSession } from '@/lib/session'
import { getDrafts } from '@/app/actions/drafts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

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
            <p className="text-sm text-muted-foreground">{drafts.length} draft{drafts.length !== 1 ? 's' : ''} total</p>
          </div>
          <Link href="/dashboard">
            <Button size="sm">Generate More</Button>
          </Link>
        </div>

        {drafts.length === 0 ? (
          <div className="rounded-lg border border-dashed p-16 text-center">
            <p className="text-sm text-muted-foreground">No drafts yet. Go to the dashboard and click &quot;Generate Today&apos;s Drafts&quot;.</p>
            <Link href="/dashboard" className="mt-4 inline-block">
              <Button variant="outline" size="sm">Go to Dashboard</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {drafts.map((draft, i) => (
              <Card key={draft.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-muted-foreground flex items-center justify-between">
                    <span>Draft #{draft.id}</span>
                    <span>{new Date(draft.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {draft.imageUrl ? (
                    <div className="relative h-48 w-full overflow-hidden rounded-md bg-muted">
                      <Image
                        src={draft.imageUrl}
                        alt={`Draft ${draft.id}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-48 w-full rounded-md bg-muted flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">No image</span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed line-clamp-4">{draft.caption}</p>
                  {draft.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {draft.hashtags.map((tag: string) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
