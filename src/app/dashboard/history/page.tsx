import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'
import { getDraftStats, getDraftsPage } from '@/app/actions/drafts'
import { getSocialAccounts } from '@/app/actions/social'
import { ContentHistory } from '@/components/content-history'
import { PageHeader } from '@/components/app-shell'
import { DRAFT_STATUSES, type DraftStatus } from '@/lib/schema'

const FILTERS = ['all', ...DRAFT_STATUSES] as const
type Filter = (typeof FILTERS)[number]

function parseFilter(value: string | string[] | undefined): Filter {
  if (typeof value !== 'string') return 'all'
  return FILTERS.includes(value as Filter) ? (value as Filter) : 'all'
}

export default async function ContentHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await getSession()
  if (!session) redirect('/login')

  const params = await searchParams
  const filter = parseFilter(params.status)
  const search = typeof params.q === 'string' ? params.q : ''
  const pageNumber = Number(params.page) || 1

  const [stats, page, accounts] = await Promise.all([
    getDraftStats(session.userId),
    getDraftsPage(session.userId, {
      status: filter === 'all' ? 'all' : (filter as DraftStatus),
      search,
      page: pageNumber,
    }),
    getSocialAccounts(session.userId),
  ])

  const connected = accounts
    .filter((account) => account.status === 'connected')
    .map((account) => account.platform)

  return (
    <>
      <PageHeader
        title="Content History"
        subtitle="Everything BufferAI has published, scheduled, or tried"
      />
      <ContentHistory
        userId={session.userId}
        stats={stats}
        page={page}
        filter={filter}
        search={search}
        connected={connected}
      />
    </>
  )
}
