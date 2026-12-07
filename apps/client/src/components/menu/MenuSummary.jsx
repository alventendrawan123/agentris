import { CheckCircle2, EyeOff, UtensilsCrossed } from 'lucide-react'

function MenuSummary({ total = 0, aktifCount = 0, nonaktifCount = 0 }) {
  const cards = [
    {
      label: 'Total Menu',
      description: 'Seluruh item katalog warung',
      value: total,
      valueClass: 'text-foreground',
      iconClass: 'bg-secondary text-foreground',
      icon: UtensilsCrossed,
    },
    {
      label: 'Aktif di Kasir',
      description: 'Tersedia untuk dicatat',
      value: aktifCount,
      valueClass: 'text-emerald-700',
      iconClass: 'bg-emerald-50 text-emerald-700',
      icon: CheckCircle2,
    },
    {
      label: 'Nonaktif / Habis',
      description: 'Disembunyikan dari kasir',
      value: nonaktifCount,
      valueClass: 'text-muted-foreground',
      iconClass: 'bg-secondary text-muted-foreground',
      icon: EyeOff,
    },
  ]

  return (
    <section
      aria-label="Ringkasan katalog menu"
      className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6"
    >
      {cards.map(
        ({ label, description, value, valueClass, iconClass, icon: Icon }) => (
          <div
            key={label}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-base font-semibold text-muted-foreground">
                {label}
              </p>
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-3">
              <p
                className={`text-2xl font-extrabold tracking-tight tabular-nums ${valueClass}`}
              >
                {value} menu
              </p>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {description}
              </p>
            </div>
          </div>
        ),
      )}
    </section>
  )
}

export default MenuSummary
