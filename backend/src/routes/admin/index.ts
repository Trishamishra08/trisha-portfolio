import { Router } from 'express'
import {
  MessageStatusSchema, ProjectInputSchema, SectionOrderSchema, SectionPatchSchema, ServiceInputSchema,
  SettingsInputSchema, SkillGroupInputSchema, StatInputSchema, StepInputSchema, TimelineInputSchema,
} from '@portfolio/shared'
import * as settings from '../../controllers/settings.controller'
import * as sections from '../../controllers/section.controller'
import * as media from '../../controllers/media.controller'
import * as messages from '../../controllers/message.controller'
import * as publishing from '../../controllers/publish.controller'
import * as site from '../../controllers/site.controller'
import { requireAdmin } from '../../middlewares/auth'
import { singleFile } from '../../middlewares/upload'
import { validate } from '../../middlewares/validate'
import { collectionModels } from '../../models/collections.model'
import { collectionRouter } from './collection.routes'

const r = Router()
r.use(requireAdmin) // everything below needs a signed-in admin

r.get('/settings', settings.get)
r.put('/settings', validate(SettingsInputSchema), settings.update)

r.get('/sections', sections.list)
r.put('/sections/order', validate(SectionOrderSchema), sections.reorder)
r.patch('/sections/:key', validate(SectionPatchSchema), sections.patch)

r.use('/projects', collectionRouter(collectionModels.projects, ProjectInputSchema))
r.use('/services', collectionRouter(collectionModels.services, ServiceInputSchema))
r.use('/skills', collectionRouter(collectionModels.skills, SkillGroupInputSchema))
r.use('/steps', collectionRouter(collectionModels.steps, StepInputSchema))
r.use('/timeline', collectionRouter(collectionModels.timeline, TimelineInputSchema))
r.use('/stats', collectionRouter(collectionModels.stats, StatInputSchema))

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
