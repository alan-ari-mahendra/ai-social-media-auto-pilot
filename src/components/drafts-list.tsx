'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type Draft = {
  id: number
  imageUrl: string | null
  caption: string | null
  hashtags: string[]
  status: string
  createdAt: Date
}

type Props = {
  drafts: Draft[]
}

export function DraftsList({ drafts }: Props) {
  const [selected, setSelected] = useState<Draft | null>(null)

  return (
    <>
      {drafts.length === 0 ? (
        <div className="rounded-lg border border-dashed p-16 text-center">
          <p className="text-sm text-muted-foreground">
            No drafts yet. Click &quot;Generate Today&apos;s Drafts&quot; on the dashboard.
          </p>
          <Link href="/dashboard" className="mt-4 inline-block">
            <Button variant="outline" size="sm">Go to Dashboard</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {drafts.map((draft) => (
            <Card
              key={draft.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setSelected(draft)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-muted-foreground flex items-center justify-between">
                  <span>Draft #{draft.id}</span>
                  <span>
                    {new Date(draft.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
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
                <p className="text-sm leading-relaxed line-clamp-3">{draft.caption}</p>
                {draft.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {draft.hashtags.map((tag) => (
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

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between pr-6">
              <span>Draft #{selected?.id}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {selected &&
                  new Date(selected.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
              </span>
            </DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              {selected.imageUrl ? (
                <div className="relative w-full overflow-hidden rounded-md bg-muted" style={{ aspectRatio: '1/1' }}>
                  <Image
                    src={selected.imageUrl}
                    alt={`Draft ${selected.id}`}
                    fill
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="w-full rounded-md bg-muted flex items-center justify-center h-48">
                  <span className="text-xs text-muted-foreground">No image</span>
                </div>
              )}

              <p className="text-sm leading-relaxed">{selected.caption}</p>

              {selected.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {selected.hashtags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
