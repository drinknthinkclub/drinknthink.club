import { requireAdmin } from '../../../../lib/admin'
import EventForm from '../../../../components/admin/EventForm'
export default async function NewEventPage() { await requireAdmin(); return <EventForm/> }
