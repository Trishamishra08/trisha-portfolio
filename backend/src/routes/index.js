import { Router } from 'express'
import publicRoutes from './public.routes.js'
import authRoutes from './auth.routes.js'
import adminRoutes from './admin/index.js'

/** Mounted at /api/v1. */
const r = Router()
r.use(publicRoutes)
r.use('/auth', authRoutes)
r.use('/admin', adminRoutes)
export default r
