import { useMemo, useState } from 'react'
import {
  TIME_SLOTS,
  formatFullDate,
  formatMonthLong,
  formatMonthShort,
  formatShortDate,
  formatWeekdayShort,
  getDateRangeList,
  getMonthRangeList,
  getShiftedLocalDate,
  getTimeSlotKey,
  getTodayLocalDate,
  parseLocalDate,
} from '@/utils/date'
import { useTransactionsData } from '@/lib/mockStore'
import { SAMPLE_REVIEWS } from '@/utils/dummyData'
import {
  filterItemsByPeriod,
  resolvePeriodBounds,
} from '@/utils/periodFilter'
import {
  computeBalance,
  computeTopMenus,
  computeTransactionHighlights,
} from '@/utils/transactionStats'

function getDayCount(startStr, endStr) {
  const start = parseLocalDate(startStr)
  const end = parseLocalDate(endStr)
  if (!start || !end || start > end) return null
  return Math.round((end - start) / 86400000) + 1
}

export function useDashboard() {
  const transactions = useTransactionsData()
  const [period, setPeriod] = useState('minggu')
  const [startDate, setStartDate] = useState(() => getShiftedLocalDate(6))
  const [endDate, setEndDate] = useState(getTodayLocalDate)

  const periodTransactions = useMemo(
    () =>
      filterItemsByPeriod(transactions, {
        period,
        startDate,
        endDate,
      }),
    [transactions, period, startDate, endDate],
  )

  const balance = useMemo(
    () => computeBalance(periodTransactions),
    [periodTransactions],
  )

  const highlights = useMemo(
    () => computeTransactionHighlights(periodTransactions),
    [periodTransactions],
  )

  const chart = useMemo(() => {
    const { start, end } = resolvePeriodBounds(period, startDate, endDate)
    const dayCount = getDayCount(start, end)

    // Case 1: Single day -> Grouped bar chart by time slot (Pagi, Siang, Sore, Malam)
    if (period === 'hari' || (period === 'custom' && dayCount === 1)) {
      if (periodTransactions.length === 0) {
        return { data: [], type: 'bar' }
      }

      const bySlot = new Map()
      periodTransactions.forEach((item) => {
        const key = getTimeSlotKey(item.jam)
        const current = bySlot.get(key) ?? { pemasukan: 0, pengeluaran: 0 }
        if (item.tipe === 'pemasukan') {
          current.pemasukan += item.totalHarga
        } else {
          current.pengeluaran += item.totalHarga
        }
        bySlot.set(key, current)
      })

      return {
        type: 'bar',
        data: TIME_SLOTS.map((slot) => {
          const totals = bySlot.get(slot.key) ?? {
            pemasukan: 0,
            pengeluaran: 0,
          }
          return {
            label: slot.label,
            fullDate: slot.fullLabel,
            pemasukan: totals.pemasukan,
            pengeluaran: totals.pengeluaran,
          }
        }),
      }
    }

    // Group daily totals for short and monthly ranges
    const byDate = new Map()
    periodTransactions.forEach((item) => {
      const current = byDate.get(item.tanggal) ?? {
        pemasukan: 0,
        pengeluaran: 0,
      }
      if (item.tipe === 'pemasukan') {
        current.pemasukan += item.totalHarga
      } else {
        current.pengeluaran += item.totalHarga
      }
      byDate.set(item.tanggal, current)
    })

    // Case 2: Short range (2-14 days) -> Daily grouped bar chart
    if (
      period === 'minggu' ||
      (period === 'custom' && dayCount !== null && dayCount <= 14)
    ) {
      const dates = getDateRangeList(start, end, 15)
      return {
        type: 'bar',
        data: dates.map((tanggal) => {
          const totals = byDate.get(tanggal) ?? {
            pemasukan: 0,
            pengeluaran: 0,
          }
          return {
            tanggal,
            label:
              period === 'minggu'
                ? formatWeekdayShort(tanggal)
                : formatShortDate(tanggal),
            fullDate: formatFullDate(tanggal),
            pemasukan: totals.pemasukan,
            pengeluaran: totals.pengeluaran,
          }
        }),
      }
    }

    // Case 3: Monthly range (15-62 days) -> Daily area chart
    if (
      period === 'bulan' ||
      (period === 'custom' && dayCount !== null && dayCount <= 62)
    ) {
      const dates = getDateRangeList(start, end, 62)
      return {
        type: 'area',
        data: dates.map((tanggal) => {
          const totals = byDate.get(tanggal) ?? {
            pemasukan: 0,
            pengeluaran: 0,
          }
          return {
            tanggal,
            label: formatShortDate(tanggal),
            fullDate: formatFullDate(tanggal),
            pemasukan: totals.pemasukan,
            pengeluaran: totals.pengeluaran,
          }
        }),
      }
    }

    // Case 4: Yearly or >62 days -> Monthly grouped bar chart
    const byMonth = new Map()
    periodTransactions.forEach((item) => {
      const monthKey = item.tanggal.slice(0, 7)
      const current = byMonth.get(monthKey) ?? {
        pemasukan: 0,
        pengeluaran: 0,
      }
      if (item.tipe === 'pemasukan') {
        current.pemasukan += item.totalHarga
      } else {
        current.pengeluaran += item.totalHarga
      }
      byMonth.set(monthKey, current)
    })

    const monthKeys =
      start && end
        ? getMonthRangeList(start, end)
        : Array.from(byMonth.keys()).sort()

    return {
      type: 'bar',
      data: monthKeys.map((monthKey) => {
        const totals = byMonth.get(monthKey) ?? {
          pemasukan: 0,
          pengeluaran: 0,
        }
        return {
          monthKey,
          label: formatMonthShort(monthKey),
          fullDate: formatMonthLong(monthKey),
          pemasukan: totals.pemasukan,
          pengeluaran: totals.pengeluaran,
        }
      }),
    }
  }, [period, startDate, endDate, periodTransactions])

  const topMenus = useMemo(
    () => computeTopMenus(periodTransactions, 5),
    [periodTransactions],
  )

  const recentTransactions = useMemo(
    () =>
      [...periodTransactions]
        .sort(
          (a, b) =>
            b.tanggal.localeCompare(a.tanggal) ||
            (b.jam ?? '').localeCompare(a.jam ?? ''),
        )
        .slice(0, 5),
    [periodTransactions],
  )

  const sentiment = useMemo(() => {
    const filtered = filterItemsByPeriod(SAMPLE_REVIEWS, {
      period,
      startDate,
      endDate,
    })

    const total = filtered.length
    const positif = filtered.filter((r) => r.sentimen === 'positif').length
    const negatif = filtered.filter((r) => r.sentimen === 'negatif').length

    const positifPct = total > 0 ? Math.round((positif / total) * 100) : 0
    const negatifPct = total > 0 ? 100 - positifPct : 0

    return {
      total,
      positif,
      negatif,
      positifPct,
      negatifPct,
    }
  }, [period, startDate, endDate])

  return {
    period,
    setPeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    highlights,
    chartData: chart.data,
    chartType: chart.type,
    topMenus,
    recentTransactions,
    sentiment,
  }
}
