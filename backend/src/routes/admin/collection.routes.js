import { Router } from 'express'

import { OrderSchema } from '@portfolio/shared'

import { createCollectionController } from '../../controllers/collection.controller.js'
import { validate } from '../../middlewares/validate.js'
import { createCollectionService } from '../../services/collection.service.js'

/** GET / · POST / · PUT /order · GET/PATCH/DELETE /:id, for any list collection. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function collectionRouter(model, schema) {
  const ctrl = createCollectionController(createCollectionService(model))
  const r = Router()
  r.get('/', ctrl.list)
  r.post('/', validate(schema), ctrl.create)
  r.put('/order', validate(OrderSchema), ctrl.reorder) // before /:id so "order" isn't read as an id
  r.get('/:id', ctrl.get)
  r.patch('/:id', validate(schema.partial()), ctrl.update)
  r.delete('/:id', ctrl.remove)
  return r
}
