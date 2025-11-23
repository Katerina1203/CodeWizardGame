import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { openAPI } from 'better-auth/plugins'
import { db } from '@/db/db'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  // Allow requests from the frontend development server
  trustedOrigins: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  plugins: [
    openAPI()
  ]
  // socialProviders: {
  //   github: {
  //     clientId: env.GITHUB_CLIENT_ID,
  //     clientSecret: env.GITHUB_CLIENT_SECRET,
  //   },
  //   google: {
  //     clientId: env.GOOGLE_CLIENT_ID,
  //     clientSecret: env.GOOGLE_CLIENT_SECRET,
  //   },
  // },
})

export type AuthType = {
  user: typeof auth.$Infer.Session.user | null
  session: typeof auth.$Infer.Session.session | null
}