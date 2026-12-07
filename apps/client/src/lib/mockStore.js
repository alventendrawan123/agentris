import { useSyncExternalStore } from 'react'
import { SAMPLE_MENUS, SAMPLE_TRANSACTIONS } from '@/utils/dummyData'

let menusState = SAMPLE_MENUS.map((item) => ({
  image: null,
  aktif: true,
  ...item,
}))

let transactionsState = SAMPLE_TRANSACTIONS.map((item) => ({ ...item }))

const menuListeners = new Set()
const transactionListeners = new Set()

function emitMenus() {
  menuListeners.forEach((listener) => listener())
}

function emitTransactions() {
  transactionListeners.forEach((listener) => listener())
}

function subscribeMenus(listener) {
  menuListeners.add(listener)
  return () => menuListeners.delete(listener)
}

function subscribeTransactions(listener) {
  transactionListeners.add(listener)
  return () => transactionListeners.delete(listener)
}

function getMenusSnapshot() {
  return menusState
}

function getTransactionsSnapshot() {
  return transactionsState
}

function getCurrentTimeHHMM() {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function nextMenuId() {
  const maxNum = menusState.reduce((max, item) => {
    const match = /^M(\d+)$/i.exec(item.id || '')
    const num = match ? Number(match[1]) : 0
    return num > max ? num : max
  }, 0)
  return `M${String(maxNum + 1).padStart(3, '0')}`
}

function nextTransactionCode(prefix) {
  const regex = new RegExp(`^${prefix}-(\\d+)`, 'i')
  const maxNum = transactionsState.reduce((max, item) => {
    const target = item.transaksiId || item.id || ''
    const match = regex.exec(target)
    const num = match ? Number(match[1]) : 0
    return num > max ? num : max
  }, 0)
  return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`
}

export function useMenusData() {
  return useSyncExternalStore(subscribeMenus, getMenusSnapshot, getMenusSnapshot)
}

export function useTransactionsData() {
  return useSyncExternalStore(
    subscribeTransactions,
    getTransactionsSnapshot,
    getTransactionsSnapshot,
  )
}

export function createMenuRecord({ name, kategori, price, image = null, aktif = true }) {
  const trimmedName = name.trim()
  const duplicate = menusState.some(
    (item) => item.name.trim().toLowerCase() === trimmedName.toLowerCase(),
  )
  if (duplicate) {
    return { ok: false, error: 'Nama menu sudah ada di katalog.' }
  }

  const created = {
    id: nextMenuId(),
    name: trimmedName,
    kategori: kategori.trim(),
    price: Math.max(0, Math.round(Number(price) || 0)),
    image: image?.trim() || null,
    aktif: Boolean(aktif),
  }

  menusState = [created, ...menusState]
  emitMenus()
  return { ok: true, data: created }
}

export function updateMenuRecord(id, updates) {
  const existing = menusState.find((item) => item.id === id)
  if (!existing) {
    return { ok: false, error: 'Menu tidak ditemukan.' }
  }

  const nextName =
    updates.name !== undefined ? updates.name.trim() : existing.name
  const duplicate = menusState.some(
    (item) =>
      item.id !== id &&
      item.name.trim().toLowerCase() === nextName.toLowerCase(),
  )
  if (duplicate) {
    return { ok: false, error: 'Nama menu sudah digunakan menu lain.' }
  }

  const updated = {
    ...existing,
    name: nextName,
    kategori:
      updates.kategori !== undefined
        ? updates.kategori.trim()
        : existing.kategori,
    price:
      updates.price !== undefined
        ? Math.max(0, Math.round(Number(updates.price) || 0))
        : existing.price,
    image:
      updates.image !== undefined
        ? updates.image?.trim() || null
        : existing.image,
    aktif: updates.aktif !== undefined ? Boolean(updates.aktif) : existing.aktif,
  }

  menusState = menusState.map((item) => (item.id === id ? updated : item))
  emitMenus()
  return { ok: true, data: updated }
}

export function toggleMenuActiveRecord(id) {
  const existing = menusState.find((item) => item.id === id)
  if (!existing) {
    return { ok: false, error: 'Menu tidak ditemukan.' }
  }
  return updateMenuRecord(id, { aktif: !existing.aktif })
}

export function deleteMenuRecord(id) {
  const existing = menusState.find((item) => item.id === id)
  if (!existing) {
    return { ok: false, error: 'Menu tidak ditemukan.' }
  }
  menusState = menusState.filter((item) => item.id !== id)
  emitMenus()
  return { ok: true, data: existing }
}

export function addIncomeNotaRecord({ tanggal, namaPembeli = 'Umum', items = [] }) {
  if (!tanggal || items.length === 0) {
    return { ok: false, error: 'Data pesanan tidak lengkap.' }
  }

  const transaksiId = nextTransactionCode('PJ')
  const jam = getCurrentTimeHHMM()
  const buyer = namaPembeli.trim() || 'Umum'

  const newRows = items.map((item, idx) => ({
    id: `${transaksiId}-${String(idx + 1).padStart(2, '0')}`,
    transaksiId,
    namaPembeli: buyer,
    tanggal,
    jam,
    namaItem: item.name,
    jumlah: item.quantity,
    hargaSatuan: item.price,
    totalHarga: item.price * item.quantity,
    tipe: 'pemasukan',
  }))

  transactionsState = [...newRows, ...transactionsState]
  emitTransactions()
  return { ok: true, data: { transaksiId, rows: newRows } }
}

export function addExpenseBatchRecord({ tanggal, items = [], keterangan = '' }) {
  if (!tanggal || items.length === 0) {
    return { ok: false, error: 'Data pengeluaran tidak lengkap.' }
  }

  const jam = getCurrentTimeHHMM()
  const note = keterangan.trim() || null
  const createdRows = []

  items.forEach((entry) => {
    const id = nextTransactionCode('PG')
    const row = {
      id,
      transaksiId: id,
      tanggal,
      jam,
      namaItem: entry.item.trim(),
      keterangan: note,
      jumlah: 1,
      totalHarga: Math.round(Number(entry.harga) || 0),
      tipe: 'pengeluaran',
    }
    createdRows.push(row)
    transactionsState = [row, ...transactionsState]
  })

  emitTransactions()
  return { ok: true, data: createdRows }
}

export function updateIncomeNotaRecord(
  transaksiId,
  { tanggal, namaPembeli = 'Umum', items = [] },
) {
  if (!transaksiId || !tanggal || items.length === 0) {
    return { ok: false, error: 'Nota harus memiliki minimal 1 item.' }
  }

  const existingRows = transactionsState.filter(
    (row) =>
      row.tipe === 'pemasukan' && (row.transaksiId || row.id) === transaksiId,
  )
  if (existingRows.length === 0) {
    return { ok: false, error: 'Nota penjualan tidak ditemukan.' }
  }

  const jam = existingRows[0].jam || getCurrentTimeHHMM()
  const buyer = namaPembeli.trim() || 'Umum'

  const rebuiltRows = items.map((item, idx) => {
    const qty = Math.max(1, Math.round(Number(item.jumlah) || 1))
    const unitPrice = Math.max(0, Math.round(Number(item.hargaSatuan) || 0))
    return {
      id: `${transaksiId}-${String(idx + 1).padStart(2, '0')}`,
      transaksiId,
      namaPembeli: buyer,
      tanggal,
      jam,
      namaItem: item.namaItem.trim(),
      jumlah: qty,
      hargaSatuan: unitPrice,
      totalHarga: qty * unitPrice,
      tipe: 'pemasukan',
    }
  })

  const firstIndex = transactionsState.findIndex(
    (row) =>
      row.tipe === 'pemasukan' && (row.transaksiId || row.id) === transaksiId,
  )
  const remaining = transactionsState.filter(
    (row) =>
      !(row.tipe === 'pemasukan' && (row.transaksiId || row.id) === transaksiId),
  )

  const insertAt = Math.min(Math.max(0, firstIndex), remaining.length)
  transactionsState = [
    ...remaining.slice(0, insertAt),
    ...rebuiltRows,
    ...remaining.slice(insertAt),
  ]
  emitTransactions()
  return { ok: true, data: rebuiltRows }
}

export function deleteIncomeNotaRecord(transaksiId) {
  const exists = transactionsState.some(
    (row) =>
      row.tipe === 'pemasukan' && (row.transaksiId || row.id) === transaksiId,
  )
  if (!exists) {
    return { ok: false, error: 'Nota penjualan tidak ditemukan.' }
  }

  transactionsState = transactionsState.filter(
    (row) =>
      !(row.tipe === 'pemasukan' && (row.transaksiId || row.id) === transaksiId),
  )
  emitTransactions()
  return { ok: true }
}

export function updateExpenseRecord(
  id,
  { tanggal, namaItem, totalHarga, keterangan = '' },
) {
  const existing = transactionsState.find(
    (row) => row.tipe === 'pengeluaran' && row.id === id,
  )
  if (!existing) {
    return { ok: false, error: 'Catatan pengeluaran tidak ditemukan.' }
  }

  const updated = {
    ...existing,
    tanggal,
    namaItem: namaItem.trim(),
    totalHarga: Math.max(1, Math.round(Number(totalHarga) || 0)),
    keterangan: keterangan?.trim() || null,
  }

  transactionsState = transactionsState.map((row) =>
    row.id === id ? updated : row,
  )
  emitTransactions()
  return { ok: true, data: updated }
}

export function deleteExpenseRecord(id) {
  const exists = transactionsState.some(
    (row) => row.tipe === 'pengeluaran' && row.id === id,
  )
  if (!exists) {
    return { ok: false, error: 'Catatan pengeluaran tidak ditemukan.' }
  }

  transactionsState = transactionsState.filter((row) => row.id !== id)
  emitTransactions()
  return { ok: true }
}
