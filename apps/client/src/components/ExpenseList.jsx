import { ReceiptText, Trash2 } from 'lucide-react'
import { formatRupiah } from '../utils/formatRupiah'

function ExpenseList({ items = [], onRemove, onReset }) {
  const totalExpense = items.reduce((sum, item) => sum + item.total, 0)

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs">
      <div className="flex shrink-0 items-center justify-between border-b border-[#E9E6E1] pb-3.5">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-[#4A2A1A]" />
          <h2 className="text-xl font-bold text-[#1F1A17]">Pengeluaran</h2>
        </div>

        {items.length > 0 && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-medium text-[#5B524B] hover:text-[#1F1A17] cursor-pointer"
          >
            Hapus semua
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="flex h-full min-h-40 items-center justify-center px-2 text-center">
            <p className="text-base text-[#5B524B]">
              Belum ada pengeluaran dicatat.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E9E6E1]">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-[#1F1A17]">
                    {item.keterangan}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5B524B]">{item.tanggal}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="text-base font-bold text-[#4A2A1A]">
                    {formatRupiah(item.total)}
                  </span>
                  {onRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Hapus ${item.keterangan}`}
                      className="rounded-lg p-1.5 text-[#5B524B] transition-colors hover:bg-[#F3F2F0] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto shrink-0 space-y-2 border-t border-[#E9E6E1] pt-3.5 text-base">
        <div className="flex items-center justify-between text-[#5B524B]">
          <span>Jumlah catatan</span>
          <span className="text-lg font-bold text-[#1F1A17]">{items.length} item</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-[#1F1A17]">Total keluar</span>
          <span className="text-xl font-extrabold text-[#4A2A1A]">
            {formatRupiah(totalExpense)}
          </span>
        </div>
      </div>
    </aside>
  )
}

export default ExpenseList
