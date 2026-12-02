import { Trash2 } from 'lucide-react'
import { handleInputChange } from '@/utils/handleInputChange'

function ExpenseItemRow({
  index,
  item,
  harga,
  canRemove,
  onItemChange,
  onHargaChange,
  onRemove,
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_240px_auto]">
      <input
        type="text"
        value={item}
        onChange={handleInputChange(onItemChange)}
        placeholder="Contoh: Ayam 2 kilo"
        aria-label={`Item ${index + 1}`}
        className="w-full rounded-xl border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground/50 focus:outline-none"
      />

      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-medium text-muted-foreground">
          Rp
        </span>
        <input
          type="number"
          min="1"
          step="100"
          inputMode="numeric"
          value={harga}
          onChange={handleInputChange(onHargaChange)}
          placeholder="50000"
          aria-label={`Harga item ${index + 1}`}
          className="w-full rounded-xl border border-border bg-card py-3 pr-4 pl-11 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground/50 focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label={`Hapus baris ${index + 1}`}
        className="grid h-11 w-11 place-items-center justify-self-end rounded-xl border border-border text-muted-foreground transition-colors hover:bg-background hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export default ExpenseItemRow
