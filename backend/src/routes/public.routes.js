import { Router } from 'express'
import { MessageInputSchema } from '@portfolio/shared'
import * as site from '../controllers/site.controller.js'
import * as messages from '../controllers/message.controller.js'
import { messageLimiter } from '../middlewares/rateLimit.js'
import { validate } from '../middlewares/validate.js'

const r = Router()
r.get('/site', site.getSite)
r.post('/messages', messageLimiter, validate(MessageInputSchema), messages.create)
export default r
