import { Router } from 'express'
import { MessageInputSchema } from '@portfolio/shared'
import * as site from '../controllers/site.controller'
import * as messages from '../controllers/message.controller'
import { messageLimiter } from '../middlewares/rateLimit'
import { validate } from '../middlewares/validate'

const r = Router()
r.get('/site', site.getSite)
r.post('/messages', messageLimiter, validate(MessageInputSchema), messages.create)
export default r
