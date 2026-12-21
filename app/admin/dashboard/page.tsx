import { requireAdmin } from '../../../lib/admin'
import AdminEventList from '../../../components/admin/AdminEventList'
export default async function DashboardPage() { await requireAdmin(); return <AdminEventList/> }
