import EmptyState from '@/components/common/EmptyState'
import TransaksiItem from './TransaksiItem'

function TransaksiList({ items = [] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        message="Belum ada riwayat transaksi pada filter ini."
        className="min-h-48"
      />
    )
  }

  return (
    <div>
      <div className="sticky top-0 z-10 hidden grid-cols-[110px_1fr_72px_130px] gap-3 border-b border-border bg-card px-2 py-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground sm:grid md:grid-cols-[140px_1fr_100px_160px] md:gap-4">
        <span>Tanggal</span>
        <span>Nama Item</span>
        <span className="text-center">Jumlah</span>
        <span className="text-right">Total</span>
      </div>

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <TransaksiItem
            key={item.id}
            tanggal={item.tanggal}
            namaItem={item.namaItem}
            jumlah={item.jumlah}
            totalHarga={item.totalHarga}
            tipe={item.tipe}
          />
        ))}
      </ul>
    </div>
  )
}

export default TransaksiList
