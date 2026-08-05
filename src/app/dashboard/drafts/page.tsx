import { permanentRedirect } from 'next/navigation'

/** Drafts became Content History in the redesign; keep existing links working. */
export default function DraftsPage() {
  permanentRedirect('/dashboard/history')
}
