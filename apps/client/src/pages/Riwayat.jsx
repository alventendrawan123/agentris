import Balance from '../components/Balance'
import DateInput from '../components/DateInput'
import Navigation from '../components/Navigation'
import PillBar from '../components/PillBar'
import Terlaris from '../components/Terlaris'
import Transaksi from '../components/Transaksi'
import { useRiwayat } from '../hooks/useRiwayat'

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
    topMenus,
  } = useRiwayat()

  return (
    <div className="flex min-h-screen flex-col lg:h-dvh lg:overflow-hidden">
      <Navigation />
      <main className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col gap-5 px-4 pt-2 pb-6 sm:px-6 lg:px-8">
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

        <div className="grid flex-1 min-h-0 grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="min-h-0 lg:col-span-2">
            <Transaksi
              items={transactions}
              typeFilter={typeFilter}
              onTypeFilterChange={setTypeFilter}
            />
          </div>

          <div className="min-h-0 lg:col-span-1">
            <Terlaris items={topMenus} />
          </div>
        </div>
      </main>
    </div>
  )
}

export default Riwayat
