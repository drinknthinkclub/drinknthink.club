import { requireAdmin } from '../../../lib/admin'
import ProfessorOutreach from '../../../components/admin/ProfessorOutreach'
export default async function OutreachPage() {
  await requireAdmin()
  return <ProfessorOutreach sender={process.env.EMAIL_FROM || ''} configured={Boolean(process.env.EMAIL_FROM && process.env.RESEND_API_KEY)} />
}
