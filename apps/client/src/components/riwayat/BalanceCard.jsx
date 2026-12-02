import { formatRupiah } from '@/utils/formatRupiah'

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

export default BalanceCard
