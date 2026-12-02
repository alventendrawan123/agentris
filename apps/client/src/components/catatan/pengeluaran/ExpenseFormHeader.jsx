import { Plus, Trash2 } from 'lucide-react'
import DateInput from '@/components/common/DateInput'
import QuickChips from '@/components/common/QuickChips'
import { EXPENSE_QUICK_ITEMS } from '@/utils/dummyData'
import { handleInputChange } from '@/utils/handleInputChange'

function ExpenseFormHeader({
  tanggal,
  onTanggalChange,
  keterangan,
  onKeteranganChange,
  hasAnyItemInput,
  onClearItems,
  onAddRow,
  onSelectQuickItem,
}) {
  return (
    <div className="shrink-0 space-y-4 border-b border-[#E9E6E1] pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <DateInput
            id="expense-date"
            label="Tanggal"
            value={tanggal}
            onChange={onTanggalChange}
          />

          <div className="flex min-w-56 flex-1 items-center gap-2.5">
            <label
              htmlFor="expense-note"
              className="shrink-0 text-base font-medium text-[#5B524B]"
            >
              Keterangan
            </label>
            <input
              id="expense-note"
              type="text"
              value={keterangan}
              onChange={handleInputChange(onKeteranganChange)}
              placeholder="Opsional, misal: Belanja pasar pagi"
              className="w-full rounded-xl border border-[#E9E6E1] bg-white px-4 py-2.5 text-base text-[#1F1A17] placeholder:text-[#5B524B]/70 focus:border-[#4A2A1A] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onClearItems}
            disabled={!hasAnyItemInput}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E6E1] bg-white px-4 py-2.5 text-base font-medium text-[#5B524B] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Hapus Semua</span>
          </button>

          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E9E6E1] px-4 py-2.5 text-base font-semibold text-[#1F1A17] transition-colors hover:bg-[#1F1A17] hover:text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Item</span>
          </button>
        </div>
      </div>

      <QuickChips items={EXPENSE_QUICK_ITEMS} onSelect={onSelectQuickItem} />
    </div>
  )
}

export default ExpenseFormHeader
