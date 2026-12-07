import * as catatanRepository from '../repositories/catatanRepository.js'
import { InvariantError, NotFoundError } from '../../../exceptions/index.js'
import response from '../../../utils/response.js'

const formatDate = (date) => date.toISOString().slice(0, 10)

const formatTimeWib = (date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)

const parseDateOnly = (dateStr) => new Date(`${dateStr}T00:00:00.000Z`)

const getNextSequence = (latestId, prefix) => {
  if (!latestId) return 1
  const numeric = Number.parseInt(latestId.replace(`${prefix}-`, ''), 10)
  return Number.isNaN(numeric) ? 1 : numeric + 1
}

const formatSeqId = (prefix, num) => `${prefix}-${String(num).padStart(5, '0')}`

const validateDateRange = (startDate, endDate) => {
  if (startDate && endDate && startDate > endDate) {
    throw new InvariantError('startDate tidak boleh lebih besar dari endDate')
  }
}

const formatPenjualan = (record) => {
  const details = record.details || []
  const totalItem = details.reduce((sum, d) => sum + d.jumlah, 0)

  return {
    idTransaksi: record.idTransaksi,
    tanggal: formatDate(record.tanggal),
    jam: formatTimeWib(record.createdAt),
    namaPembeli: record.namaPembeli,
    sumberData: record.sumberData,
    totalItem,
    totalTransaksi: record.totalTransaksi,
    items: details.map((d) => ({
      idDetail: d.idDetail,
      menuId: d.idMenu,
      name: d.namaMenu,
      price: d.hargaSatuan,
      quantity: d.jumlah,
      subtotal: d.subtotal,
    })),
    createdAt: record.createdAt,
  }
}

const formatPengeluaran = (record) => ({
  idPengeluaran: record.idPengeluaran,
  batchId: record.batchId,
  tanggal: formatDate(record.tanggal),
  jam: formatTimeWib(record.createdAt),
  item: record.namaItem,
  kategori: record.kategori,
  keterangan: record.keterangan,
  harga: record.total,
  sumberData: record.sumberData,
  createdAt: record.createdAt,
})

export const addPemasukan = async (req, res) => {
  const { tanggal, namaPembeli, items } = req.body
  const userId = req.user?.id ?? null

  const uniqueMenuIds = [...new Set(items.map((i) => i.menuId))]
  const menus = await catatanRepository.findMenusByIds(uniqueMenuIds)
  const menuMap = new Map(menus.map((m) => [m.idMenu, m]))

  for (const item of items) {
    if (!menuMap.has(item.menuId)) {
      throw new NotFoundError(`Menu dengan ID '${item.menuId}' tidak ditemukan`)
    }
  }

  const latest = await catatanRepository.findLatestPenjualan()
  const nextSeq = getNextSequence(latest?.idTransaksi, 'PJ')
  const idTransaksi = formatSeqId('PJ', nextSeq)

  let totalTransaksi = 0
  const details = items.map((item, index) => {
    const menu = menuMap.get(item.menuId)
    const subtotal = menu.harga * item.quantity
    totalTransaksi += subtotal

    return {
      idDetail: `${idTransaksi}-${String(index + 1).padStart(2, '0')}`,
      idMenu: menu.idMenu,
      namaMenu: menu.namaMenu,
      jumlah: item.quantity,
      hargaSatuan: menu.harga,
      subtotal,
    }
  })

  const created = await catatanRepository.createPenjualan({
    idTransaksi,
    userId,
    tanggal: parseDateOnly(tanggal),
    namaPembeli,
    totalTransaksi,
    sumberData: 'aplikasi',
    details: { create: details },
  })

  return response(res, 201, 'Pesanan berhasil disimpan', formatPenjualan(created))
}

export const addPengeluaran = async (req, res) => {
  const { tanggal, kategori, items } = req.body
  const userId = req.user?.id ?? null

  const batchId =
    items.length > 1
      ? `BATCH-${tanggal.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`
      : null

  const latest = await catatanRepository.findLatestPengeluaran()
  let nextSeq = getNextSequence(latest?.idPengeluaran, 'PG')

  const records = items.map((item) => {
    const idPengeluaran = formatSeqId('PG', nextSeq)
    nextSeq += 1

    return {
      idPengeluaran,
      batchId,
      userId,
      tanggal: parseDateOnly(tanggal),
      namaItem: item.item,
      kategori,
      keterangan: item.keterangan || null,
      total: item.harga,
      sumberData: 'aplikasi',
    }
  })

  const created = await catatanRepository.createPengeluaran(records)
  const totalBelanja = created.reduce((sum, r) => sum + r.total, 0)
  const jam = formatTimeWib(created[0].createdAt)

  return response(res, 201, 'Pengeluaran berhasil disimpan', {
    batchId,
    tanggal,
    jam,
    kategori,
    sumberData: 'aplikasi',
    totalItem: created.length,
    totalBelanja,
    records: created.map(formatPengeluaran),
  })
}

export const getPemasukan = async (req, res) => {
  const filter = req.validate ?? {}
  validateDateRange(filter.startDate, filter.endDate)

  const records = await catatanRepository.findAllPenjualan(filter)
  const totalPemasukan = records.reduce((sum, r) => sum + r.totalTransaksi, 0)

  return response(res, 200, 'Daftar pemasukan berhasil diambil', {
    totalPemasukan,
    totalTransaksi: records.length,
    pemasukan: records.map(formatPenjualan),
  })
}

export const getPengeluaran = async (req, res) => {
  const filter = req.validate ?? {}
  validateDateRange(filter.startDate, filter.endDate)

  const records = await catatanRepository.findAllPengeluaran(filter)
  const totalPengeluaran = records.reduce((sum, r) => sum + r.total, 0)

  return response(res, 200, 'Daftar pengeluaran berhasil diambil', {
    totalPengeluaran,
    totalItem: records.length,
    pengeluaran: records.map(formatPengeluaran),
  })
}

export const getAllCatatan = async (req, res) => {
  const filter = req.validate ?? {}
  validateDateRange(filter.startDate, filter.endDate)

  const [penjualanList, pengeluaranList] = await Promise.all([
    catatanRepository.findAllPenjualan(filter),
    catatanRepository.findAllPengeluaran(filter),
  ])

  const pemasukanTotal = penjualanList.reduce((sum, p) => sum + p.totalTransaksi, 0)
  const pengeluaranTotal = pengeluaranList.reduce((sum, g) => sum + g.total, 0)

  const balance = {
    pemasukan: pemasukanTotal,
    pengeluaran: pengeluaranTotal,
    selisih: pemasukanTotal - pengeluaranTotal,
  }

  const pemasukanItems = penjualanList.flatMap((p) =>
    (p.details || []).map((d) => ({
      id: d.idDetail,
      transaksiId: p.idTransaksi,
      tanggal: formatDate(p.tanggal),
      jam: formatTimeWib(p.createdAt),
      namaPembeli: p.namaPembeli,
      menuId: d.idMenu,
      namaItem: d.namaMenu,
      jumlah: d.jumlah,
      hargaSatuan: d.hargaSatuan,
      totalHarga: d.subtotal,
      tipe: 'pemasukan',
      createdAt: p.createdAt,
    })),
  )

  const pengeluaranItems = pengeluaranList.map((g) => ({
    id: g.idPengeluaran,
    transaksiId: g.idPengeluaran,
    tanggal: formatDate(g.tanggal),
    jam: formatTimeWib(g.createdAt),
    namaItem: g.namaItem,
    kategori: g.kategori,
    keterangan: g.keterangan,
    jumlah: 1,
    totalHarga: g.total,
    tipe: 'pengeluaran',
    createdAt: g.createdAt,
  }))

  const transactions = [...pemasukanItems, ...pengeluaranItems].sort((a, b) => {
    if (b.tanggal !== a.tanggal) {
      return b.tanggal.localeCompare(a.tanggal)
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return response(res, 200, 'Daftar catatan berhasil diambil', {
    balance,
    transactions,
  })
}

const buildPenjualanDetails = async (idTransaksi, items, existingDetails = []) => {
  const existingMap = new Map(existingDetails.map((d) => [d.idDetail, d]))

  for (const item of items) {
    if (item.idDetail && !existingMap.has(item.idDetail)) {
      throw new NotFoundError(
        `Item nota '${item.idDetail}' tidak ditemukan pada transaksi ${idTransaksi}`,
      )
    }
  }

  const newMenuIds = [
    ...new Set(items.filter((i) => !i.idDetail).map((i) => i.menuId)),
  ]
  const menus = newMenuIds.length
    ? await catatanRepository.findMenusByIds(newMenuIds)
    : []
  const menuMap = new Map(menus.map((m) => [m.idMenu, m]))

  return items.map((item, index) => {
    const idDetail = `${idTransaksi}-${String(index + 1).padStart(2, '0')}`

    // Item lama mempertahankan nama & harga historis saat nota dibuat.
    if (item.idDetail) {
      const old = existingMap.get(item.idDetail)
      return {
        idDetail,
        idMenu: old.idMenu,
        namaMenu: old.namaMenu,
        jumlah: item.quantity,
        hargaSatuan: old.hargaSatuan,
        subtotal: old.hargaSatuan * item.quantity,
      }
    }

    const menu = menuMap.get(item.menuId)
    if (!menu) {
      throw new NotFoundError(`Menu dengan ID '${item.menuId}' tidak ditemukan atau nonaktif`)
    }
    return {
      idDetail,
      idMenu: menu.idMenu,
      namaMenu: menu.namaMenu,
      jumlah: item.quantity,
      hargaSatuan: menu.harga,
      subtotal: menu.harga * item.quantity,
    }
  })
}

export const getPenjualanById = async (req, res) => {
  const record = await catatanRepository.findPenjualanById(req.params.id)
  if (!record) {
    throw new NotFoundError(`Transaksi '${req.params.id}' tidak ditemukan`)
  }
  return response(res, 200, 'Detail pemasukan berhasil diambil', formatPenjualan(record))
}

export const updatePemasukan = async (req, res) => {
  const { id } = req.params
  const { tanggal, namaPembeli, items } = req.body

  const existing = await catatanRepository.findPenjualanById(id)
  if (!existing) {
    throw new NotFoundError(`Transaksi '${id}' tidak ditemukan`)
  }

  const details = await buildPenjualanDetails(id, items, existing.details)
  const totalTransaksi = details.reduce((sum, d) => sum + d.subtotal, 0)

  const updated = await catatanRepository.replacePenjualan(id, {
    tanggal: parseDateOnly(tanggal),
    namaPembeli,
    totalTransaksi,
    details,
  })

  return response(res, 200, 'Nota berhasil diperbarui', formatPenjualan(updated))
}

export const deletePemasukan = async (req, res) => {
  const { id } = req.params
  const existing = await catatanRepository.findPenjualanById(id)
  if (!existing) {
    throw new NotFoundError(`Transaksi '${id}' tidak ditemukan`)
  }

  await catatanRepository.deletePenjualanById(id)
  return response(res, 200, 'Nota berhasil dihapus')
}

export const updatePengeluaran = async (req, res) => {
  const { id } = req.params
  const { tanggal, kategori, item, harga, keterangan } = req.body

  const existing = await catatanRepository.findPengeluaranById(id)
  if (!existing) {
    throw new NotFoundError(`Pengeluaran '${id}' tidak ditemukan`)
  }

  const data = {}
  if (tanggal !== undefined) data.tanggal = parseDateOnly(tanggal)
  if (kategori !== undefined) data.kategori = kategori
  if (item !== undefined) data.namaItem = item
  if (harga !== undefined) data.total = harga
  if (keterangan !== undefined) data.keterangan = keterangan || null

  const updated = await catatanRepository.updatePengeluaranById(id, data)
  return response(res, 200, 'Pengeluaran berhasil diperbarui', formatPengeluaran(updated))
}

export const deletePengeluaran = async (req, res) => {
  const { id } = req.params
  const existing = await catatanRepository.findPengeluaranById(id)
  if (!existing) {
    throw new NotFoundError(`Pengeluaran '${id}' tidak ditemukan`)
  }

  await catatanRepository.deletePengeluaranById(id)
  return response(res, 200, 'Pengeluaran berhasil dihapus')
}
