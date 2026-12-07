import express from 'express'
import authenticateToken from '../../../middlewares/auth.js'
import validate from '../../../middlewares/validate.js'
import { registerSchema } from '../validation/schema.js'
import { getMe, register } from '../controller/userController.js'

const router = express.Router()

router.post('/auth/register', validate(registerSchema), register)
router.get('/auth/me', authenticateToken, getMe)

export default router
