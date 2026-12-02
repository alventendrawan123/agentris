import { useMemo, useState } from 'react'
import { getShiftedLocalDate, getTodayLocalDate } from '@/utils/date'
import { SAMPLE_TRANSACTIONS } from '@/utils/dummyData'
import { filterItemsByPeriod } from '@/utils/periodFilter'
import { computeBalance } from '@/utils/transactionStats'

export function useRiwayat() {
  const [period, setPeriod] = useState('bulan')
  const [typeFilter, setTypeFilter] = useState('semua')
  const [startDate, setStartDate] = useState(() => getShiftedLocalDate(29))
  const [endDate, setEndDate] = useState(getTodayLocalDate)

  const periodTransactions = useMemo(
    () =>
      filterItemsByPeriod(SAMPLE_TRANSACTIONS, {
        period,
        startDate,
        endDate,
      }),
    [period, startDate, endDate],
  )

  const balance = useMemo(
    () => computeBalance(periodTransactions),
    [periodTransactions],
  )

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'semua') return periodTransactions
    return periodTransactions.filter((item) => item.tipe === typeFilter)
  }, [periodTransactions, typeFilter])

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
  }
}
