import { requireAdmin } from '../../../lib/admin'
import DomainManager from '../../../components/admin/DomainManager'
export default async function DomainsPage() { await requireAdmin(); return <DomainManager/> }
