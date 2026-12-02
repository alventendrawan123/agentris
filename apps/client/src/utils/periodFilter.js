import {
  getShiftedLocalDate,
  getTodayLocalDate,
  getYearStartLocalDate,
} from './date'

export const PERIOD_OPTIONS = [
  { label: 'Hari Ini', value: 'hari' },
  { label: 'Minggu Ini', value: 'minggu' },
  { label: 'Bulan Ini', value: 'bulan' },
  { label: 'Tahun Ini', value: 'tahun' },
  { label: 'Custom', value: 'custom' },
]

export function resolvePeriodBounds(period, startDate, endDate) {
  const today = getTodayLocalDate()

  if (period === 'hari') {
    return { start: today, end: today }
  }
  if (period === 'minggu') {
    return { start: getShiftedLocalDate(6), end: today }
  }
  if (period === 'bulan') {
    return { start: getShiftedLocalDate(29), end: today }
  }
  if (period === 'tahun') {
    return { start: getYearStartLocalDate(), end: today }
  }

  return {
    start: startDate || '',
    end: endDate || '',
  }
}

export function filterItemsByPeriod(
  items = [],
  { period, startDate, endDate, dateKey = 'tanggal' },
) {
  const { start, end } = resolvePeriodBounds(period, startDate, endDate)

  return items.filter((item) => {
    const itemDate = item[dateKey]
    if (!itemDate) return false
    const afterStart = !start || itemDate >= start
    const beforeEnd = !end || itemDate <= end
    return afterStart && beforeEnd
  })
}
