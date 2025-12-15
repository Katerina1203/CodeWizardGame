import { db, pool } from '@/db/db'
import { user } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function main() {
  console.log('Deleting admin user...')

  const result = await db
    .delete(user)
    .where(eq(user.email, 'admin@admin.com'))

  console.log('✅ Admin user deleted')
}

main()
  .catch((err) => {
    console.error('Error:', err)
    process.exitCode = 1
  })
  .finally(() => {
    pool.end()
  })
