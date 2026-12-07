import express from 'express'
import authenticateToken from '../../../middlewares/auth.js'
import validate, { validateQuery } from '../../../middlewares/validate.js'
import {
  addPenjualanSchema,
  addPengeluaranSchema,
  catatanQuerySchema,
  updatePenjualanSchema,
  updatePengeluaranSchema,
} from '../validation/schema.js'
import {
  addPemasukan,
  addPengeluaran,
  deletePemasukan,
  deletePengeluaran,
  getAllCatatan,
  getPemasukan,
  getPengeluaran,
  getPenjualanById,
  updatePemasukan,
  updatePengeluaran,
} from '../controller/catatanController.js'

const router = express.Router()

router.get('/catatan', authenticateToken, validateQuery(catatanQuerySchema), getAllCatatan)

router.get('/penjualan', authenticateToken, validateQuery(catatanQuerySchema), getPemasukan)
router.post('/penjualan', authenticateToken, validate(addPenjualanSchema), addPemasukan)
router.get('/penjualan/:id', authenticateToken, getPenjualanById)
router.put('/penjualan/:id', authenticateToken, validate(updatePenjualanSchema), updatePemasukan)
router.delete('/penjualan/:id', authenticateToken, deletePemasukan)

router.get('/pengeluaran', authenticateToken, validateQuery(catatanQuerySchema), getPengeluaran)
router.post('/pengeluaran', authenticateToken, validate(addPengeluaranSchema), addPengeluaran)
router.put('/pengeluaran/:id', authenticateToken, validate(updatePengeluaranSchema), updatePengeluaran)
router.delete('/pengeluaran/:id', authenticateToken, deletePengeluaran)

export default router
