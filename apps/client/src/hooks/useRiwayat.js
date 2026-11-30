import { useMemo, useState } from 'react'
import { getShiftedLocalDate, getTodayLocalDate } from '../utils/date'
import { SAMPLE_TRANSACTIONS } from '../utils/dummyData'

export function useRiwayat() {
  const [period, setPeriod] = useState('bulan')
  const [typeFilter, setTypeFilter] = useState('semua')
  const [startDate, setStartDate] = useState(() => getShiftedLocalDate(29))
  const [endDate, setEndDate] = useState(getTodayLocalDate)

  const periodTransactions = useMemo(() => {
    const today = getTodayLocalDate()
    const weekStart = getShiftedLocalDate(6)
    const monthStart = getShiftedLocalDate(29)

    return SAMPLE_TRANSACTIONS.filter((item) => {
      if (period === 'hari') {
        return item.tanggal === today
      }
      if (period === 'minggu') {
        return item.tanggal >= weekStart && item.tanggal <= today
      }
      if (period === 'bulan') {
        return item.tanggal >= monthStart && item.tanggal <= today
      }
      const afterStart = !startDate || item.tanggal >= startDate
      const beforeEnd = !endDate || item.tanggal <= endDate
      return afterStart && beforeEnd
    })
  }, [period, startDate, endDate])

  const balance = useMemo(() => {
    const pemasukan = periodTransactions
      .filter((item) => item.tipe === 'pemasukan')
      .reduce((sum, item) => sum + item.totalHarga, 0)
    const pengeluaran = periodTransactions
      .filter((item) => item.tipe === 'pengeluaran')
      .reduce((sum, item) => sum + item.totalHarga, 0)

    return {
      pemasukan,
      pengeluaran,
      selisih: pemasukan - pengeluaran,
    }
  }, [periodTransactions])

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'semua') return periodTransactions
    return periodTransactions.filter((item) => item.tipe === typeFilter)
  }, [periodTransactions, typeFilter])

  const topMenus = useMemo(() => {
    const map = new Map()

    periodTransactions.forEach((item) => {
      if (item.tipe !== 'pemasukan') return
      const current = map.get(item.namaItem) ?? {
        name: item.namaItem,
        sold: 0,
        revenue: 0,
      }
      current.sold += item.jumlah
      current.revenue += item.totalHarga
      map.set(item.namaItem, current)
    })

    return Array.from(map.values())
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 10)
  }, [periodTransactions])

  return {
    period,
    setPeriod,
    typeFilter,
    setTypeFilter,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    transactions: filteredTransactions,
    topMenus,
  }
}
