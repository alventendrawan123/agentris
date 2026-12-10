import { Link } from 'react-router-dom'
import Panel from '@/components/common/Panel'
import TransaksiList from '@/components/riwayat/TransaksiList'

function RecentTransactions({ items = [], isToday = false, loading = false }) {
  return (
    <Panel
      title={isToday ? 'Transaksi Hari Ini' : 'Transaksi Terbaru'}
      action={
        <Link
          to="/riwayat"
          className="text-sm font-semibold text-primary hover:underline"
        >
          Lihat semua
        </Link>
      }
      contentClassName="overflow-y-auto px-1 sm:px-2"
    >
      <TransaksiList
        items={items}
        emptyMessage={loading ? 'Memuat transaksi...' : undefined}
      />
    </Panel>
  )
}

export default RecentTransactions
