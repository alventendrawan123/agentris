import { formatRupiah } from '@/utils/formatRupiah'

function ExpenseFormFooter({ filledItemCount, totalBelanja }) {
  return (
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
  )
}

export default ExpenseFormFooter
