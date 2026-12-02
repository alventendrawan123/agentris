export function computeBalance(transactions = []) {
  const pemasukan = transactions
    .filter((item) => item.tipe === 'pemasukan')
    .reduce((sum, item) => sum + item.totalHarga, 0)
  const pengeluaran = transactions
    .filter((item) => item.tipe === 'pengeluaran')
    .reduce((sum, item) => sum + item.totalHarga, 0)

  return {
    pemasukan,
    pengeluaran,
    selisih: pemasukan - pengeluaran,
  }
}

export function computeTopMenus(transactions = [], limit = 5) {
  const map = new Map()

  transactions.forEach((item) => {
    if (item.tipe !== 'pemasukan') return
    const current = map.get(item.namaItem) ?? {
      name: item.namaItem,
      sold: 0,
      revenue: 0,
    }
    current.sold += item.jumlah
    current.revenue += item.totalHarga
    map.set(item.namaItem, current)
  })

  return Array.from(map.values())
    .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue)
    .slice(0, limit)
}
