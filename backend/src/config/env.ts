import { z } from 'zod'

/** Empty strings in .env count as "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema.optional())

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().default(4000),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  IP_HASH_SALT: z.string().min(16, 'IP_HASH_SALT must be at least 16 characters'),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5174'),
  PUBLIC_URL: z.string().default('http://localhost:4000'),
  UPLOAD_DIR: z.string().default('uploads'),
  TRUST_PROXY: z.coerce.number().int().default(1),
  CLOUDINARY_URL: optional(z.string().startsWith('cloudinary://')),
  VERCEL_DEPLOY_HOOK: optional(z.url()),
  RESEND_API_KEY: optional(z.string()),
  NOTIFY_EMAIL: optional(z.email()),
  MAIL_FROM: z.string().default('Portfolio <onboarding@resend.dev>'),
})

const parsed = EnvSchema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment:\n' + parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n'))
  process.exit(1)
}

export const env = parsed.data
export const isProd = env.NODE_ENV === 'production'
export const corsOrigins = env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
