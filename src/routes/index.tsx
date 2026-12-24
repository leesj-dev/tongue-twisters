import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { useDeferredValue, useMemo } from 'react'
import { AccountBar } from '../components/AccountBar'
import { Header } from '../components/Header'
import { ListingControls } from '../components/ListingControls'
import { Timeline } from '../components/Timeline'
import { TwisterGrid } from '../components/TwisterGrid'
import { defaultListing, listingSchema, listTwisters, type Listing } from '../domain/listing'
import { authorsOf } from '../domain/twister'
import { getTwisters, getViewer } from '../functions/twisters'

export const Route = createFileRoute('/')({
  validateSearch: listingSchema,
  search: { middlewares: [stripSearchParams(defaultListing)] },
  loader: async () => {
    const [twisters, viewer] = await Promise.all([getTwisters(), getViewer()])
    return { twisters, viewer }
  },
  // Filtering happens in the browser; edits refresh the data explicitly.
  staleTime: Infinity,
  component: Home,
})

function Home() {
  const { twisters, viewer } = Route.useLoaderData()
  const listing = Route.useSearch()
  const navigate = Route.useNavigate()
  const deferred = useDeferredValue(listing)

  const authors = useMemo(() => [...new Set(twisters.flatMap(authorsOf))].sort(), [twisters])
  const visible = useMemo(() => listTwisters(twisters, deferred), [twisters, deferred])

  const changeListing = (change: Partial<Listing>) =>
    navigate({ search: previous => ({ ...previous, ...change }), replace: true, resetScroll: false })

  return (
    <main className="mx-auto my-4 w-[min(1120px,92%)] sm:my-9">
      <Header />
      <Timeline twisters={twisters} />
      <ListingControls listing={listing} authors={authors} onChange={changeListing} />
      <AccountBar viewer={viewer}>
        <p aria-live="polite" className="text-lg font-bold max-sm:text-base">
          {deferred.q.trim() || deferred.author ? '검색 결과' : '전체'}{' '}
          <span className="text-brand">{visible.length}</span>개
        </p>
      </AccountBar>
      <TwisterGrid twisters={visible} view={listing.view} term={deferred.q.trim()} canEdit={!!viewer?.contributor} />
    </main>
  )
}
