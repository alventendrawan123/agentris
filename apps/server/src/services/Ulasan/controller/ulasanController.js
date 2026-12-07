import * as ulasanRepository from '../repositories/ulasanRepository.js'
import { InvariantError, NotFoundError } from '../../../exceptions/index.js'
import response from '../../../utils/response.js'

const SENTIMENT_TIMEOUT_MS = 8000

const formatDate = (date) => date.toISOString().slice(0, 10)

const formatUlasan = (record) => ({
  id: record.idUlasan,
  sumber: record.sumber,
  namaPelanggan: record.namaPelanggan,
  rating: record.rating,
  isiUlasan: record.isiUlasan,
  sentimen: record.sentimen,
  confidence: record.confidence,
  tanggal: formatDate(record.tanggalUlasan),
  createdAt: record.createdAt,
})

const percentage = (count, total) => (total > 0 ? Math.round((count / total) * 100) : 0)

const buildSummary = (records) => {
  const total = records.length
  const count = (label) => records.filter((r) => r.sentimen === label).length
  const positif = count('positif')
  const netral = count('netral')
  const negatif = count('negatif')
  const rated = records.filter((r) => typeof r.rating === 'number')
  const averageRating = rated.length
    ? Number((rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1))
    : 0

  return {
    total,
    positif,
    netral,
    negatif,
    belumDianalisis: total - positif - netral - negatif,
    positifPct: percentage(positif, total),
    netralPct: percentage(netral, total),
    negatifPct: percentage(negatif, total),
    averageRating,
  }
}

// Sentimen dilabeli AI Service. Jika layanan belum siap, ulasan tetap disimpan
// dengan sentimen null agar input pengguna tidak hilang.
const analyzeSentiment = async (reviews) => {
  const baseUrl = process.env.AI_SERVICE_URL
  if (!baseUrl) return new Map()

  try {
    const res = await fetch(`${baseUrl}/sentiment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviews: reviews.map((r) => ({ id: r.idUlasan, text: r.isiUlasan })),
      }),
      signal: AbortSignal.timeout(SENTIMENT_TIMEOUT_MS),
    })
    if (!res.ok) return new Map()

    const body = await res.json()
    return new Map(
      (body.results ?? []).map((r) => [r.id, { sentimen: r.sentiment, confidence: r.confidence }]),
    )
  } catch {
    return new Map()
  }
}

const nextSequence = (latestId) => {
  if (!latestId) return 1
  const numeric = Number.parseInt(latestId.replace(/^REV-/i, ''), 10)
  return Number.isNaN(numeric) ? 1 : numeric + 1
}

export const getUlasan = async (req, res) => {
  const filter = req.validate ?? {}
  if (filter.startDate && filter.endDate && filter.startDate > filter.endDate) {
    throw new InvariantError('startDate tidak boleh lebih besar dari endDate')
  }

  const records = await ulasanRepository.findAllUlasan(filter)

  return response(res, 200, 'Daftar ulasan berhasil diambil', {
    summary: buildSummary(records),
    reviews: records.map(formatUlasan),
  })
}

export const addUlasan = async (req, res) => {
  const { reviews } = req.body

  const latest = await ulasanRepository.findLatestUlasan()
  let seq = nextSequence(latest?.idUlasan)

  const drafts = reviews.map((review) => {
    const idUlasan = `REV-${String(seq).padStart(5, '0')}`
    seq += 1
    return {
      idUlasan,
      sumber: review.sumber,
      namaPelanggan: review.namaPelanggan?.trim() || null,
      rating: review.rating ?? null,
      isiUlasan: review.isiUlasan,
      tanggalUlasan: new Date(`${review.tanggal}T00:00:00.000Z`),
    }
  })

  const sentiments = await analyzeSentiment(drafts)
  const records = drafts.map((draft) => ({
    ...draft,
    sentimen: sentiments.get(draft.idUlasan)?.sentimen ?? null,
    confidence: sentiments.get(draft.idUlasan)?.confidence ?? null,
  }))

  const created = await ulasanRepository.createManyUlasan(records)

  return response(res, 201, `${created.length} ulasan berhasil disimpan`, {
    saved: created.map(formatUlasan),
  })
}

export const deleteUlasan = async (req, res) => {
  const { id } = req.params
  const existing = await ulasanRepository.findUlasanById(id)
  if (!existing) {
    throw new NotFoundError(`Ulasan '${id}' tidak ditemukan`)
  }

  await ulasanRepository.deleteUlasanById(id)
  return response(res, 200, 'Ulasan berhasil dihapus')
}
