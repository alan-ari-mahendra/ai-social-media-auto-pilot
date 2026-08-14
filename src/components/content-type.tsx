import { ClapperboardIcon, GalleryHorizontalIcon, ImageIcon } from "lucide-react"

import type { ContentType } from "@/lib/schema"

export const CONTENT_TYPE_META: Record<
  ContentType,
  { label: string; description: string; icon: typeof ImageIcon; available: boolean }
> = {
  single_image: {
    label: "Single Image",
    description: "One cover image with a caption",
    icon: ImageIcon,
    available: true,
  },
  video_script: {
    label: "Video Script",
    description: "A filming script — you shoot and upload it yourself",
    icon: ClapperboardIcon,
    available: true,
  },
  carousel: {
    label: "Carousel",
    description: "Multiple slide images with one shared caption",
    icon: GalleryHorizontalIcon,
    available: true,
  },
}
