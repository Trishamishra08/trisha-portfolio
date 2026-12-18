import { Router } from 'express'
import {
  MessageStatusSchema,
  ProjectInputSchema,
  SectionOrderSchema,
  SectionPatchSchema,
  ServiceInputSchema,
  SettingsInputSchema,
  SkillGroupInputSchema,
  StatInputSchema,
  StepInputSchema,
  TimelineInputSchema,
} from '@portfolio/shared'
import { collectionControllers } from '../../controllers/collection.controller.js'
import * as settings from '../../controllers/settings.controller.js'
import * as sections from '../../controllers/section.controller.js'
import * as media from '../../controllers/media.controller.js'
import * as messages from '../../controllers/message.controller.js'
import * as publishing from '../../controllers/publish.controller.js'
import * as site from '../../controllers/site.controller.js'
import { requireAdmin } from '../../middlewares/auth.js'
import { singleFile } from '../../middlewares/upload.js'
import { validate } from '../../middlewares/validate.js'
import { collectionRouter } from './collection.routes.js'

const r = Router()
r.use(requireAdmin) // everything below needs a signed-in admin

r.get('/settings', settings.get)
r.put('/settings', validate(SettingsInputSchema), settings.update)

r.get('/sections', sections.list)
r.put('/sections/order', validate(SectionOrderSchema), sections.reorder)
r.patch('/sections/:key', validate(SectionPatchSchema), sections.patch)

r.use('/projects', collectionRouter(collectionControllers.projects, ProjectInputSchema))
r.use('/services', collectionRouter(collectionControllers.services, ServiceInputSchema))
r.use('/skills', collectionRouter(collectionControllers.skills, SkillGroupInputSchema))
r.use('/steps', collectionRouter(collectionControllers.steps, StepInputSchema))
r.use('/timeline', collectionRouter(collectionControllers.timeline, TimelineInputSchema))
r.use('/stats', collectionRouter(collectionControllers.stats, StatInputSchema))

r.get('/media', media.list)
r.post('/media', singleFile, media.upload)
r.get('/media/:id/usage', media.usage)
r.patch('/media/:id', media.updateAlt)
r.delete('/media/:id', media.remove)

r.get('/messages', messages.list)
r.patch('/messages/:id', validate(MessageStatusSchema), messages.setStatus)

r.get('/preview', site.preview)
r.post('/publish', publishing.publish)
r.get('/revisions', publishing.revisions)
r.post('/revisions/:id/restore', publishing.restore)

export default r
