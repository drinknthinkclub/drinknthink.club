import { requireAdmin } from '../../../../lib/admin'
import EventEditor from '../../../../components/admin/EventEditor'
export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  return <EventEditor id={id}/>
}
