import { useMemo, useState } from 'react'
import { getShiftedLocalDate, getTodayLocalDate } from '@/utils/date'
import { SAMPLE_REVIEWS } from '@/utils/dummyData'
import { filterItemsByPeriod } from '@/utils/periodFilter'

// Sumber ulasan sesuai dataset aktual DS (google_maps, gofood) + input manual warung
export const REVIEW_SOURCES = ['Google Maps', 'GoFood', 'Manual']

export const SOURCE_FILTER_OPTIONS = [
  { label: 'Semua Sumber', value: 'semua' },
  ...REVIEW_SOURCES.map((source) => ({ label: source, value: source })),
]

const NEGATIVE_KEYWORDS =
  /\b(lama|kurang|keasinan|asin|tawar|hambar|dingin|tumpah|bocor|tertinggal|lupa|kotor|mahal|kecewa|keras|alot|basi|habis|salah|berminyak|longgar|tidak enak|ga enak|gak enak)\b/i

// Klasifikasi sentimen biner (positif | negatif) sesuai model V5 Data Science
function inferBinarySentiment(isiUlasan = '', rating = null) {
  const hasNeg = NEGATIVE_KEYWORDS.test(isiUlasan)

  if (typeof rating === 'number') {
    if (rating <= 2) {
      return { sentimen: 'negatif', confidence: 0.92 }
    }
    if (rating >= 4 && !hasNeg) {
      return { sentimen: 'positif', confidence: 0.94 }
    }
  }

  if (hasNeg) {
    return { sentimen: 'negatif', confidence: 0.89 }
  }
  return { sentimen: 'positif', confidence: 0.91 }
}

export function useUlasan() {
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS)
  const [period, setPeriod] = useState('bulan')
  const [startDate, setStartDate] = useState(() => getShiftedLocalDate(29))
  const [endDate, setEndDate] = useState(getTodayLocalDate)
  const [sentimentFilter, setSentimentFilter] = useState('semua')
  const [sourceFilter, setSourceFilter] = useState('semua')
  const [ratingFilter, setRatingFilter] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const periodReviews = useMemo(
    () =>
      filterItemsByPeriod(reviews, {
        period,
        startDate,
        endDate,
      }),
    [reviews, period, startDate, endDate],
  )

  const summary = useMemo(() => {
    const total = periodReviews.length
    const positif = periodReviews.filter((r) => r.sentimen === 'positif').length
    const negatif = periodReviews.filter((r) => r.sentimen === 'negatif').length

    const positifPct = total > 0 ? Math.round((positif / total) * 100) : 0
    const negatifPct = total > 0 ? 100 - positifPct : 0

    const ratedReviews = periodReviews.filter(
      (r) => typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5,
    )
    const ratedCount = ratedReviews.length
    const unratedCount = total - ratedCount
    const averageRating =
      ratedCount > 0
        ? ratedReviews.reduce((sum, r) => sum + r.rating, 0) / ratedCount
        : 0

    const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
      const count = ratedReviews.filter((r) => r.rating === star).length
      const percentage =
        ratedCount > 0 ? Math.round((count / ratedCount) * 100) : 0
      return { star, count, percentage }
    })

    return {
      total,
      positif,
      negatif,
      positifPct,
      negatifPct,
      ratedCount,
      unratedCount,
      averageRating,
      ratingDistribution,
    }
  }, [periodReviews])

  const filteredReviews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return [...periodReviews]
      .filter((review) => {
        if (sentimentFilter !== 'semua' && review.sentimen !== sentimentFilter) {
          return false
        }
        if (sourceFilter !== 'semua' && review.sumber !== sourceFilter) {
          return false
        }
        if (ratingFilter !== null && review.rating !== ratingFilter) {
          return false
        }
        if (query) {
          const nama = (review.namaPelanggan || '').toLowerCase()
          const isi = (review.isiUlasan || '').toLowerCase()
          const sumber = (review.sumber || '').toLowerCase()
          if (
            !nama.includes(query) &&
            !isi.includes(query) &&
            !sumber.includes(query)
          ) {
            return false
          }
        }
        return true
      })
      .sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id),
      )
  }, [
    periodReviews,
    sentimentFilter,
    sourceFilter,
    ratingFilter,
    searchQuery,
  ])

  const hasActiveFilters =
    sentimentFilter !== 'semua' ||
    sourceFilter !== 'semua' ||
    ratingFilter !== null ||
    searchQuery.trim().length > 0

  const toggleSentimentFilter = (nextSentiment) => {
    setSentimentFilter((current) =>
      current === nextSentiment ? 'semua' : nextSentiment,
    )
  }

  const toggleRatingFilter = (star) => {
    setRatingFilter((current) => (current === star ? null : star))
  }

  const resetFilters = () => {
    setSentimentFilter('semua')
    setSourceFilter('semua')
    setRatingFilter(null)
    setSearchQuery('')
  }

  const addReview = ({ sumber, namaPelanggan, rating, isiUlasan, tanggal }) => {
    const normalizedRating =
      typeof rating === 'number' && rating >= 1 && rating <= 5 ? rating : null
    const { sentimen, confidence } = inferBinarySentiment(
      isiUlasan,
      normalizedRating,
    )
    const nextReview = {
      id: `REV-${String(Date.now()).slice(-5)}`,
      sumber: sumber || 'Manual',
      namaPelanggan: namaPelanggan?.trim() || null,
      rating: normalizedRating,
      isiUlasan: isiUlasan.trim(),
      sentimen,
      confidence,
      tanggal: tanggal || getTodayLocalDate(),
    }

    setReviews((prev) => [nextReview, ...prev])
    return nextReview
  }

  const deleteReview = (id) => {
    setReviews((prev) => prev.filter((item) => item.id !== id))
  }

  return {
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    sentimentFilter,
    setSentimentFilter,
    toggleSentimentFilter,
    sourceFilter,
    setSourceFilter,
    ratingFilter,
    setRatingFilter,
    toggleRatingFilter,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    resetFilters,
    summary,
    reviews: filteredReviews,
    addReview,
    deleteReview,
  }
}
