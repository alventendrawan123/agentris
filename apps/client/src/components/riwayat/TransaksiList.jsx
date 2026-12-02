import TransaksiItem from './TransaksiItem'

function TransaksiList({ items = [] }) {
  if (items.length === 0) {
    return (
      <div className="flex h-full min-h-48 items-center justify-center px-2 text-center">
        <p className="text-base text-[#5B524B]">
          Belum ada riwayat transaksi pada filter ini.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="sticky top-0 z-10 hidden grid-cols-[140px_1fr_110px_170px] gap-4 border-b border-[#E9E6E1] bg-white px-2 py-3 text-sm font-semibold uppercase tracking-wide text-[#5B524B] sm:grid">
        <span>Tanggal</span>
        <span>Nama Item</span>
        <span className="text-center">Jumlah</span>
        <span className="text-right">Total</span>
      </div>

      <ul className="divide-y divide-[#E9E6E1]">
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
