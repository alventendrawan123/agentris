import { Plus, Trash2 } from 'lucide-react'
import DateInput from '@/components/common/DateInput'
import QuickChips from '@/components/common/QuickChips'
import { cn } from '@/lib/utils'
import { CHANNELS } from '@/utils/channels'
import { EXPENSE_QUICK_ITEMS } from '@/utils/constants'

function ExpenseFormHeader({
  tanggal,
  onTanggalChange,
  kategori,
  onKategoriChange,
  hasAnyItemInput,
  onClearItems,
  onAddRow,
  onSelectQuickItem,
}) {
  return (
    <div className="shrink-0 space-y-4 border-b border-border pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateInput
          id="expense-date"
          label="Tanggal"
          value={tanggal}
          onChange={onTanggalChange}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onClearItems}
            disabled={!hasAnyItemInput}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-base font-medium text-muted-foreground transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Hapus Semua</span>
          </button>

          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2.5 text-base font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Item</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Kategori pengeluaran
        </p>
        <div
          role="radiogroup"
          aria-label="Kategori pengeluaran"
          className="flex flex-wrap gap-2"
        >
          {CHANNELS.map((channel) => {
            const isActive = kategori === channel
            return (
              <button
                key={channel}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onKategoriChange?.(channel)}
                className={cn(
                  'rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {channel}
              </button>
            )
          })}
        </div>
      </div>

      <QuickChips items={EXPENSE_QUICK_ITEMS} onSelect={onSelectQuickItem} />
    </div>
  )
}

export default ExpenseFormHeader
