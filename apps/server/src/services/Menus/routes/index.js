import express from 'express'
import validate from '../../../middlewares/validate.js'
import {
  addMenuSchema,
  updateMenuSchema,
} from '../validation/schema.js'
import {
  addMenu,
  getAllMenu,
  getMenuByName,
  getMenuById,
  updateMenu,
  deleteMenu,
} from '../controller/menuController.js'

const router = express.Router()

router.post('/menus', validate(addMenuSchema), addMenu)
router.get('/menus', getAllMenu)
router.get('/menus/name/:name', getMenuByName)
router.get('/menus/:id', getMenuById)
router.put('/menus/:id', validate(updateMenuSchema), updateMenu)
router.delete('/menus/:id', deleteMenu)

export default router;
