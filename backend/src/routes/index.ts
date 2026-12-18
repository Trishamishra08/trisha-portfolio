import { Router } from 'express'
import publicRoutes from './public.routes'
import authRoutes from './auth.routes'
import adminRoutes from './admin'

/** Mounted at /api/v1. */
const r = Router()
r.use(publicRoutes)
r.use('/auth', authRoutes)
r.use('/admin', adminRoutes)
export default r
