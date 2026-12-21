import pg from 'pg'
const value = process.env.DATABASE_URL
if (!value) throw new Error('DATABASE_URL is missing in Amplify environment variables.')
let url
try { url = new URL(value) } catch { throw new Error('DATABASE_URL is not a valid PostgreSQL URL.') }
if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('DATABASE_URL must use PostgreSQL.')
if (url.hostname.endsWith('.pooler.supabase.com') && decodeURIComponent(url.pathname) !== '/postgres') {
  throw new Error('Supabase DATABASE_URL has an incorrect database name. Copy the transaction-pooler connection string from Supabase Connect; the database path must be /postgres. Do not paste a table name or append a password to the path.')
}
const client = new pg.Client({ connectionString: value, connectionTimeoutMillis: 10000, query_timeout: 10000 })
try {
  await client.connect()
  const result = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='Event'`)
  const columns = new Set(result.rows.map(row => row.column_name))
  if (!columns.has('id') || !columns.has('bookingLinks')) throw new Error('EVENT_MIGRATIONS_MISSING')
  await client.query('SELECT 1 FROM public."Event" LIMIT 1')
  console.log('Database connection and event schema verified.')
} catch (error) {
  const code = error.code || (error.message === 'EVENT_MIGRATIONS_MISSING' ? error.message : 'CONNECTION_FAILED')
  const hints = { '3D000':'Database name is incorrect.', '28P01':'Database credentials are incorrect.', ENOTFOUND:'Database hostname does not resolve. Use the Supabase pooler hostname.', ETIMEDOUT:'Database connection timed out.', EVENT_MIGRATIONS_MISSING:'Apply the Prisma event migrations before deployment.' }
  throw new Error(`Database preflight failed (${code}). ${hints[code] || 'Check DATABASE_URL, database availability, and migration status.'}`)
} finally { await client.end().catch(() => {}) }
