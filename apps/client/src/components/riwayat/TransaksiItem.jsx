import { formatRupiah } from '@/utils/formatRupiah'

function TransaksiItem({
  tanggal,
  namaItem,
  jumlah = 1,
  totalHarga = 0,
  tipe = 'pemasukan',
}) {
  const isIncome = tipe === 'pemasukan'

  return (
    <li className="grid grid-cols-1 gap-2 px-2 py-4 sm:grid-cols-[140px_1fr_110px_170px] sm:items-center sm:gap-4">
      <span className="text-sm font-medium text-[#5B524B]">{tanggal}</span>

      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium ${
            isIncome
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isIncome ? 'Masuk' : 'Keluar'}
        </span>
        <span className="truncate text-base font-semibold text-[#1F1A17]">
          {namaItem}
        </span>
      </div>

      <span className="text-base font-medium text-[#5B524B] sm:text-center">
        {jumlah}x
      </span>

      <span
        className={`text-base font-bold sm:text-right ${
          isIncome ? 'text-emerald-700' : 'text-rose-600'
        }`}
      >
        {isIncome ? '+' : '-'}
        {formatRupiah(totalHarga)}
      </span>
    </li>
  )
}

export default TransaksiItem
