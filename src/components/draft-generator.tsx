'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { generateDrafts, type DraftResult } from '@/app/actions/drafts'
import type { BrandProfile } from '@/lib/schema'

type Props = {
  userId: number
  brandProfile: BrandProfile
  onEditProfile: () => void
}

export function DraftGenerator({ userId, brandProfile, onEditProfile }: Props) {
  const [loading, setLoading] = useState(false)
  const [drafts, setDrafts] = useState<DraftResult[]>([])
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    setDrafts([])
    try {
      const result = await generateDrafts(brandProfile.id, userId)
      setDrafts(result.drafts ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Content Generator</h2>
          <p className="text-sm text-muted-foreground">
            Niche: <span className="font-medium">{brandProfile.niche}</span>
            {' · '}Tone: <span className="font-medium">{brandProfile.toneOfVoice}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onEditProfile}>
            Edit Profile
          </Button>
          <Button onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Today\'s Drafts'}
          </Button>
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-48 w-full rounded-md" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && drafts.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {drafts.map((draft, i) => (
            <Card key={draft.draft_id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Variation {i + 1}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {draft.image_url ? (
                  <div className="relative h-48 w-full overflow-hidden rounded-md bg-muted">
                    <Image
                      src={draft.image_url}
                      alt={`Draft ${i + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-48 w-full rounded-md bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">No image</span>
                  </div>
                )}
                <p className="text-sm leading-relaxed">{draft.caption}</p>
                {draft.hashtags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {draft.hashtags.map(tag => (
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

      {!loading && drafts.length === 0 && !error && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-sm text-muted-foreground">
            Click &quot;Generate Today&apos;s Drafts&quot; to create 3 content variations.
          </p>
        </div>
      )}
    </div>
  )
}
