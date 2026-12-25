import EventListing from '../../../components/EventListing'
export default async function EventsPage({ searchParams }: { searchParams: Promise<{ domain?: string | string[] }> }) {
  const { domain } = await searchParams
  return <EventListing key={typeof domain === 'string' ? domain : 'all'} domain={typeof domain === 'string' ? domain : ''}/>
}
