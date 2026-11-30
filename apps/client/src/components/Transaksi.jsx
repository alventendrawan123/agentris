import { History } from 'lucide-react'
import PillBar from './PillBar'
import TransaksiList from './TransaksiList'

const TYPE_FILTERS = [
  { label: 'Semua', value: 'semua' },
  { label: 'Pemasukan', value: 'pemasukan' },
  { label: 'Pengeluaran', value: 'pengeluaran' },
]

function Transaksi({ items = [], typeFilter = 'semua', onTypeFilterChange }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E9E6E1] pb-3.5">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#4A2A1A]" />
          <h2 className="text-xl font-bold text-[#1F1A17]">Riwayat Transaksi</h2>
        </div>

        <PillBar
          items={TYPE_FILTERS}
          activeValue={typeFilter}
          onChange={onTypeFilterChange}
          ariaLabel="Filter jenis transaksi"
        />
      </div>

      <div className="mt-3 flex-1 min-h-0 overflow-y-auto pr-3 pb-2">
        <TransaksiList items={items} />
      </div>
    </section>
  )
}

export default Transaksi
