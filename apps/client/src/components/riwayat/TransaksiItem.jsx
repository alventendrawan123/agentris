import { useState } from 'react'
import { ChevronDown, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'

function TransaksiItem({
  item,
  tanggal,
  namaItem,
  jumlah = 1,
  totalHarga = 0,
  tipe = 'pemasukan',
  viewMode = 'item',
  onEdit,
}) {
  const [expanded, setExpanded] = useState(false)

  const isIncome = tipe === 'pemasukan'
  const editable = Boolean(onEdit)
  const isNotaMode = viewMode === 'nota'
  const subItems = Array.isArray(item?.items) ? item.items : []
  const canExpand = isNotaMode && isIncome && subItems.length > 1
  const code = item?.transaksiId || item?.id
  const jam = item?.jam
  const buyer = item?.namaPembeli
  const keterangan = item?.keterangan

  return (
    <li>
      <div
        onClick={editable ? () => onEdit?.(item) : undefined}
        className={cn(
          'grid grid-cols-1 gap-2 px-2 py-4 sm:items-center sm:gap-3 md:gap-4',
          editable
            ? 'rounded-xl transition-colors hover:bg-background/70 sm:grid-cols-[120px_1fr_80px_130px_56px] md:grid-cols-[150px_1fr_100px_150px_64px] cursor-pointer'
            : 'sm:grid-cols-[110px_1fr_72px_130px] md:grid-cols-[140px_1fr_100px_160px]',
        )}
      >
        <div className="min-w-0">
          <span className="block text-sm font-medium text-muted-foreground tabular-nums">
            {tanggal}
          </span>
          {editable && (code || jam) && (
            <span className="mt-0.5 block truncate text-xs text-muted-foreground/80 tabular-nums">
              {code}
              {jam ? ` · ${jam}` : ''}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                'inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium',
                isIncome
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700',
              )}
            >
              {isIncome ? 'Masuk' : 'Keluar'}
            </span>

            <span className="truncate text-base font-semibold text-foreground">
              {namaItem}
            </span>

            {canExpand && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  setExpanded((prev) => !prev)
                }}
                aria-expanded={expanded}
                aria-label={expanded ? 'Tutup rincian nota' : 'Lihat rincian nota'}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                <span>{subItems.length} menu</span>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 transition-transform',
                    expanded && 'rotate-180',
                  )}
                />
              </button>
            )}
          </div>

          {editable && isIncome && buyer && buyer !== 'Umum' && (
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              Pembeli: {buyer}
            </p>
          )}
          {editable && !isIncome && keterangan && (
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {keterangan}
            </p>
          )}
        </div>

        <span className="text-base font-medium text-muted-foreground tabular-nums sm:text-center">
          {jumlah}x
        </span>

        <span
          className={cn(
            'text-base font-bold tabular-nums sm:text-right',
            isIncome ? 'text-emerald-700' : 'text-rose-600',
          )}
        >
          {isIncome ? '+' : '-'}
          {formatRupiah(totalHarga)}
        </span>

        {editable && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onEdit?.(item)
              }}
              aria-label={`Edit transaksi ${code || namaItem}`}
              title="Edit transaksi"
              className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {canExpand && expanded && (
        <div className="mx-2 mb-3 rounded-xl border border-border bg-background/60 px-4 py-2.5 sm:ml-40">
          <ul className="divide-y divide-border/70 text-sm">
            {subItems.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-3 py-1.5"
              >
                <span className="truncate font-medium text-foreground">
                  {sub.namaItem}{' '}
                  <span className="text-muted-foreground">× {sub.jumlah}</span>
                </span>
                <span className="shrink-0 font-semibold text-foreground tabular-nums">
                  {formatRupiah(sub.totalHarga)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}

export default TransaksiItem
