import { writeFileSync } from 'node:fs'
const keys = ['SUPABASE_PROJECT_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'DATABASE_URL']
const missing = keys.filter(key => !process.env[key])
if (missing.length) throw new Error(`Set these Amplify environment variables: ${missing.join(', ')}`)
writeFileSync('.env.production', keys.map(key => `${key}=${JSON.stringify(process.env[key])}`).join('\n') + '\n', { mode: 0o600 })
