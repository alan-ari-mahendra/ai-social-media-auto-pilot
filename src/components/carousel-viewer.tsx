'use client'

import * as React from 'react'
import Image from 'next/image'
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/**
 * Slide viewer for carousel drafts. Manages its own current-slide index —
 * regenerate replaces the whole carousel at once (no per-slide editing yet),
 * so there's no state to lift up to the parent.
 */
export function CarouselViewer({
  images,
  label,
  onExpand,
  className,
}: {
  images: string[]
  label: string
  onExpand?: (imageUrl: string) => void
  className?: string
}) {
  const [index, setIndex] = React.useState(0)
  const current = Math.min(index, Math.max(images.length - 1, 0))
  const src = images[current]

  function prev(e: React.MouseEvent) {
    e.stopPropagation()
    setIndex((i) => (i - 1 + images.length) % images.length)
  }

  function next(e: React.MouseEvent) {
    e.stopPropagation()
    setIndex((i) => (i + 1) % images.length)
  }

  if (images.length === 0) {
    return (
      <div className={cn('flex size-full items-center justify-center bg-muted', className)}>
        <span className="text-xs text-muted-foreground">No images</span>
      </div>
    )
  }

  return (
    <div className={cn('relative size-full overflow-hidden bg-muted', className)}>
      <Image
        key={src}
        src={src}
        alt={`${label} — slide ${current + 1} of ${images.length}`}
        fill
        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 45vw, 90vw"
        className="object-cover"
      />

      {onExpand && (
        <button
          type="button"
          title="View full size"
          onClick={(e) => {
            e.stopPropagation()
            onExpand(src)
          }}
          className="absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-[9px] border border-white/35 bg-[#0f172a]/45 text-white backdrop-blur-sm transition-colors hover:bg-[#0f172a]/70"
        >
          <ExpandIcon className="size-3.75" />
          <span className="sr-only">View full size</span>
        </button>
      )}

      <span className="absolute bottom-2.5 left-2.5 inline-flex h-5.5 items-center rounded-full bg-[#0f172a]/55 px-2.25 text-[10.5px] font-medium tracking-wide text-white backdrop-blur-sm">
        Slide {current + 1}/{images.length}
      </span>

      {images.length > 1 && (
        <>
          <button
            type="button"
            title="Previous slide"
            onClick={prev}
            className="absolute top-1/2 left-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#0f172a]/45 text-white backdrop-blur-sm transition-colors hover:bg-[#0f172a]/70"
          >
            <ChevronLeftIcon className="size-4" />
            <span className="sr-only">Previous slide</span>
          </button>
          <button
            type="button"
            title="Next slide"
            onClick={next}
            className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#0f172a]/45 text-white backdrop-blur-sm transition-colors hover:bg-[#0f172a]/70"
          >
            <ChevronRightIcon className="size-4" />
            <span className="sr-only">Next slide</span>
          </button>
          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1">
            {images.map((image, i) => (
              <span
                key={image}
                className={cn(
                  'size-1.25 rounded-full transition-colors',
                  i === current ? 'bg-white' : 'bg-white/40'
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
