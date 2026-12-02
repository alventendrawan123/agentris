import DateInput from '@/components/common/DateInput'
import PillBar from '@/components/common/PillBar'
import PageLayout from '@/components/layout/PageLayout'
import Balance from '@/components/riwayat/Balance'
import Transaksi from '@/components/riwayat/Transaksi'
import { useRiwayat } from '@/hooks/useRiwayat'

const PERIOD_OPTIONS = [
  { label: 'Hari', value: 'hari' },
  { label: 'Minggu', value: 'minggu' },
  { label: 'Bulan', value: 'bulan' },
  { label: 'Custom', value: 'custom' },
]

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
    <PageLayout fullHeight mainClassName="gap-5">
      <section className="flex shrink-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#1F1A17] sm:text-3xl">
            Riwayat
          </h1>

          <PillBar
            items={PERIOD_OPTIONS}
            activeValue={period}
            onChange={setPeriod}
            ariaLabel="Filter periode"
          />
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap items-center justify-end gap-3">
            <DateInput
              id="riwayat-start-date"
              label="Dari"
              value={startDate}
              onChange={setStartDate}
            />
            <DateInput
              id="riwayat-end-date"
              label="Sampai"
              value={endDate}
              onChange={setEndDate}
            />
          </div>
        )}
      </section>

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
