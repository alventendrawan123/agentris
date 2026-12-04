import express from 'express'
import catatanRoutes from '../services/Catatan/routes/index.js'
import menuRoutes from '../services/Menus/routes/index.js'

const router = express.Router()

router.use(catatanRoutes)
router.use(menuRoutes)

export default router
