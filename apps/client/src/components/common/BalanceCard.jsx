import { formatRupiah } from '@/utils/formatRupiah'

function BalanceCard({
  label,
  description,
  value,
  icon,
  iconClass,
  valueClass,
  loading = false,
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-base font-semibold text-muted-foreground">{label}</p>
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3">
        {loading ? (
          <p className="flex h-8 items-center">
            <span className="sr-only">Memuat {label}</span>
            <span
              aria-hidden="true"
              className="h-6 w-32 animate-pulse rounded-md bg-secondary"
            />
          </p>
        ) : (
          <p
            className={`truncate text-2xl font-extrabold tracking-tight tabular-nums ${valueClass}`}
          >
            {formatRupiah(value)}
          </p>
        )}
        <p className="mt-1 truncate text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export default BalanceCard
