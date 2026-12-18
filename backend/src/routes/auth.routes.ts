import { Router } from 'express'
import { LoginSchema } from '@portfolio/shared'
import * as auth from '../controllers/auth.controller'
import { requireAdmin } from '../middlewares/auth'
import { loginLimiter } from '../middlewares/rateLimit'
import { validate } from '../middlewares/validate'

const r = Router()
r.post('/login', loginLimiter, validate(LoginSchema), auth.login)
r.post('/refresh', auth.refresh)
r.post('/logout', auth.logout)
r.get('/me', requireAdmin, auth.me)
export default r
