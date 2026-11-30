import { Trash2 } from 'lucide-react'
import { handleInputChange } from '../utils/handleInputChange'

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
        className="w-full rounded-xl border border-[#E9E6E1] bg-white px-4 py-3 text-base text-[#1F1A17] placeholder:text-[#5B524B]/70 focus:border-[#4A2A1A] focus:outline-none"
      />

      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-medium text-[#5B524B]">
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
          className="w-full rounded-xl border border-[#E9E6E1] bg-white py-3 pr-4 pl-11 text-base text-[#1F1A17] placeholder:text-[#5B524B]/70 focus:border-[#4A2A1A] focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label={`Hapus baris ${index + 1}`}
        className="grid h-11 w-11 place-items-center justify-self-end rounded-xl border border-[#E9E6E1] text-[#5B524B] transition-colors hover:bg-[#F3F2F0] hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export default ExpenseItemRow
