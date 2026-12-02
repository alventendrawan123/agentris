import { Calendar } from 'lucide-react'
import Balance from '@/components/common/Balance'
import DateRangeFilter from '@/components/common/DateRangeFilter'
import DropdownSelect from '@/components/common/DropdownSelect'
import PageHeader from '@/components/common/PageHeader'
import PageLayout from '@/components/layout/PageLayout'
import Transaksi from '@/components/riwayat/Transaksi'
import { useRiwayat } from '@/hooks/useRiwayat'
import { PERIOD_OPTIONS } from '@/utils/periodFilter'

function Riwayat() {
  const {
    period,
    setPeriod,
    typeFilter,
    setTypeFilter,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    transactions,
  } = useRiwayat()

  return (
    <PageLayout fullHeight>
      <PageHeader
        title="Riwayat"
        actions={
          <DropdownSelect
            value={period}
            onChange={setPeriod}
            options={PERIOD_OPTIONS}
            ariaLabel="Filter periode"
            icon={<Calendar className="h-4 w-4" />}
          />
        }
      >
        {period === 'custom' && (
          <DateRangeFilter
            idPrefix="riwayat"
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        )}
      </PageHeader>

      <div className="shrink-0">
        <Balance
          pemasukan={balance.pemasukan}
          pengeluaran={balance.pengeluaran}
          selisih={balance.selisih}
        />
      </div>

      <div className="flex-1 min-h-0">
        <Transaksi
          items={transactions}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
        />
      </div>
    </PageLayout>
  )
}

export default Riwayat
