import express from 'express'
import validate from '../../../middlewares/validate.js'
import {
  addPenjualanSchema,
  addPengeluaranSchema,
} from '../validation/schema.js'
import {
  addPemasukan,
  addPengeluaran,
  getPemasukan,
  getPengeluaran,
  getAllCatatan,
} from '../controller/catatanController.js'

const router = express.Router()

router.get('/catatan', getAllCatatan)
router.get('/penjualan', getPemasukan)
router.post('/penjualan', validate(addPenjualanSchema), addPemasukan)
router.get('/pengeluaran', getPengeluaran)
router.post('/pengeluaran', validate(addPengeluaranSchema), addPengeluaran)

export default router
