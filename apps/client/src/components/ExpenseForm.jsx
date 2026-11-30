import { Plus, Trash2 } from 'lucide-react'
import DateInput from './DateInput'
import ExpenseItemRow from './ExpenseItemRow'
import QuickChips from './QuickChips'
import { useExpenseForm } from '../hooks/useExpenseForm'
import { EXPENSE_QUICK_ITEMS } from '../utils/dummyData'
import { formatRupiah } from '../utils/formatRupiah'
import { handleInputChange } from '../utils/handleInputChange'

function ExpenseForm({ onSubmit }) {
  const {
    tanggal,
    setTanggal,
    keterangan,
    setKeterangan,
    rows,
    filledItemCount,
    totalBelanja,
    hasAnyItemInput,
    addRow,
    updateRow,
    removeRow,
    selectQuickItem,
    clearItems,
    resetForm,
    validateAndBuildPayload,
  } = useExpenseForm()

  const handleFormSubmit = (event) => {
    event.preventDefault()

    const result = validateAndBuildPayload()
    onSubmit?.(result)

    if (result.ok) {
      resetForm()
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="flex h-full flex-col rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="shrink-0 space-y-4 border-b border-[#E9E6E1] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <DateInput
              id="expense-date"
              label="Tanggal"
              value={tanggal}
              onChange={setTanggal}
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
                onChange={handleInputChange(setKeterangan)}
                placeholder="Opsional, misal: Belanja pasar pagi"
                className="w-full rounded-xl border border-[#E9E6E1] bg-white px-4 py-2.5 text-base text-[#1F1A17] placeholder:text-[#5B524B]/70 focus:border-[#4A2A1A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={clearItems}
              disabled={!hasAnyItemInput}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E6E1] bg-white px-4 py-2.5 text-base font-medium text-[#5B524B] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Hapus Semua</span>
            </button>

            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E9E6E1] px-4 py-2.5 text-base font-semibold text-[#1F1A17] transition-colors hover:bg-[#1F1A17] hover:text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Item</span>
            </button>
          </div>
        </div>

        <QuickChips items={EXPENSE_QUICK_ITEMS} onSelect={selectQuickItem} />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto py-4 pr-1">
        <div className="mb-2.5 hidden grid-cols-[1fr_240px_44px] gap-3 px-1 text-sm font-semibold uppercase tracking-wide text-[#5B524B] sm:grid">
          <span>Item</span>
          <span>Harga</span>
          <span className="sr-only">Aksi</span>
        </div>

        <div className="space-y-3">
          {rows.map((row, index) => (
            <ExpenseItemRow
              key={row.id}
              index={index}
              item={row.item}
              harga={row.harga}
              canRemove={rows.length > 1}
              onItemChange={(value) => updateRow(row.id, 'item', value)}
              onHargaChange={(value) => updateRow(row.id, 'harga', value)}
              onRemove={() => removeRow(row.id)}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto shrink-0 border-t border-[#E9E6E1] pt-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <div>
              <p className="text-base text-[#5B524B]">Jumlah item</p>
              <p className="text-xl font-bold text-[#1F1A17]">
                {filledItemCount} item
              </p>
            </div>

            <div>
              <p className="text-base text-[#5B524B]">Total belanjaan</p>
              <p className="text-2xl font-extrabold text-[#4A2A1A]">
                {formatRupiah(totalBelanja)}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={filledItemCount === 0}
            className="w-full rounded-xl bg-[oklch(54.6%_0.245_262.881)] px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-[oklch(48%_0.245_262.881)] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto cursor-pointer"
          >
            Konfirmasi Pengeluaran
          </button>
        </div>
      </div>
    </form>
  )
}

export default ExpenseForm
