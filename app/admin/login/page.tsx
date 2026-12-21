import { redirect } from 'next/navigation'
import { authClient } from '../../../lib/supabase'
import LoginForm from '../../../components/admin/LoginForm'
export const dynamic = 'force-dynamic'
export default async function LoginPage() {
  const { data, error } = await (await authClient()).auth.getUser()
  if (!error && data.user?.app_metadata?.role === 'admin') redirect('/admin/dashboard')
  return <section className="admin-login"><h1>Admin sign in</h1><p>Use your authorized team account to manage events.</p><LoginForm url={process.env.SUPABASE_PROJECT_URL!} publishableKey={process.env.SUPABASE_PUBLISHABLE_KEY!}/></section>
}
