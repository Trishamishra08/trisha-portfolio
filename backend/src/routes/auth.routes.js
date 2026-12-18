import { Router } from 'express'
import { LoginSchema } from '@portfolio/shared'
import * as auth from '../controllers/auth.controller.js'
import { requireAdmin } from '../middlewares/auth.js'
import { loginLimiter } from '../middlewares/rateLimit.js'
import { validate } from '../middlewares/validate.js'

const r = Router()
r.post('/login', loginLimiter, validate(LoginSchema), auth.login)
r.post('/refresh', auth.refresh)
r.post('/logout', auth.logout)
r.get('/me', requireAdmin, auth.me)
export default r
