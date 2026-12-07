import express from 'express'
import validate from '../../../middlewares/validate.js'
import { loginSchema } from '../validation/schema.js'
import { login, logout, refreshToken } from '../controller/authController.js'

const router = express.Router()

router.post('/auth/login', validate(loginSchema), login)
router.post('/auth/refresh', refreshToken)
router.post('/auth/logout', logout)

export default router
