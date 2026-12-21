import LoginForm from '../../../components/admin/LoginForm'
export const dynamic = 'force-dynamic'
export default function LoginPage() {
  return <section className="admin-login"><h1>Admin sign in</h1><p>Use your authorized team account to manage events.</p><LoginForm url={process.env.SUPABASE_PROJECT_URL!} publishableKey={process.env.SUPABASE_PUBLISHABLE_KEY!}/></section>
}
