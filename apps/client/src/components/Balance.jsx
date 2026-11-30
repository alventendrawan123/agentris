import { TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { formatRupiah } from '../utils/formatRupiah'

function BalanceCard({ label, description, value, icon, iconClass, valueClass }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-base font-semibold text-[#5B524B]">{label}</p>
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <p
          className={`truncate text-2xl font-extrabold tracking-tight tabular-nums ${valueClass}`}
        >
          {formatRupiah(value)}
        </p>
        <p className="mt-1 truncate text-sm text-[#5B524B]">{description}</p>
      </div>
    </div>
  )
}

function Balance({ pemasukan = 0, pengeluaran = 0, selisih }) {
  const computedSelisih = selisih ?? pemasukan - pengeluaran
  const isNegative = computedSelisih < 0

  return (
    <section
      aria-label="Ringkasan saldo"
      className="grid grid-cols-1 gap-6 md:grid-cols-3"
    >
      <BalanceCard
        label="Pemasukan"
        description="Total uang masuk"
        value={pemasukan}
        valueClass="text-emerald-700"
        iconClass="bg-emerald-50 text-emerald-700"
        icon={<TrendingUp className="h-5 w-5" />}
      />

      <BalanceCard
        label="Pengeluaran"
        description="Total biaya & belanja"
        value={pengeluaran}
        valueClass="text-rose-600"
        iconClass="bg-rose-50 text-rose-600"
        icon={<TrendingDown className="h-5 w-5" />}
      />

      <BalanceCard
        label="Untung Kotor"
        description="Selisih pemasukan & pengeluaran"
        value={computedSelisih}
        valueClass={isNegative ? 'text-rose-600' : 'text-[#4A2A1A]'}
        iconClass="bg-[#E9E6E1] text-[#4A2A1A]"
        icon={<Wallet className="h-5 w-5" />}
      />
    </section>
  )
}

export default Balance
