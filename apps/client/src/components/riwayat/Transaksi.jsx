import { Filter } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import Panel from '@/components/common/Panel'
import TransaksiList from './TransaksiList'

const TYPE_FILTERS = [
  { label: 'Semua', value: 'semua' },
  { label: 'Pemasukan', value: 'pemasukan' },
  { label: 'Pengeluaran', value: 'pengeluaran' },
]

function Transaksi({ items = [], typeFilter = 'semua', onTypeFilterChange }) {
  return (
    <Panel
      title="Riwayat Transaksi"
      action={
        <DropdownSelect
          value={typeFilter}
          onChange={onTypeFilterChange}
          options={TYPE_FILTERS}
          ariaLabel="Filter jenis transaksi"
          icon={<Filter className="h-4 w-4" />}
          className="min-w-36"
        />
      }
      contentClassName="overflow-y-auto px-2 pb-4 sm:px-6"
    >
      <TransaksiList items={items} />
    </Panel>
  )
}

export default Transaksi
