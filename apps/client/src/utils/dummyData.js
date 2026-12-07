import { getShiftedLocalDate } from './date'

// 23 menu resmi berdasarkan data-science/datasets/reference/referensi_menu.csv
export const SAMPLE_MENUS = [
  { id: 'M001', kategori: 'Soto', name: 'Soto Ayam', price: 10000, aktif: true },
  { id: 'M002', kategori: 'Soto', name: 'Soto Ayam Pisah', price: 13000, aktif: true },
  { id: 'M003', kategori: 'Soto', name: 'Soto Sapi', price: 14000, aktif: true },
  { id: 'M004', kategori: 'Soto', name: 'Soto Sapi Pisah', price: 16000, aktif: true },
  { id: 'M005', kategori: 'Soto', name: 'Soto Ayam Bungkus + Nasi', price: 12000, aktif: true },
  { id: 'M006', kategori: 'Soto', name: 'Soto Daging Bungkus + Nasi', price: 17000, aktif: true },
  { id: 'M007', kategori: 'Penyetan', name: 'Nila Sambal', price: 17000, aktif: true },
  { id: 'M008', kategori: 'Penyetan', name: 'Ayam Sambal', price: 17000, aktif: true },
  { id: 'M009', kategori: 'Penyetan', name: 'Pecel Lele', price: 13000, aktif: true },
  { id: 'M010', kategori: 'Nasi Goreng', name: 'Nasi Goreng Teri Hijau', price: 20000, aktif: true },
  { id: 'M011', kategori: 'Nasi Goreng', name: 'Nasi Goreng Telur', price: 15000, aktif: true },
  { id: 'M012', kategori: 'Minuman', name: 'Teh Es', price: 3000, aktif: true },
  { id: 'M013', kategori: 'Minuman', name: 'Teh Panas', price: 3000, aktif: true },
  { id: 'M014', kategori: 'Minuman', name: 'Jeruk Es', price: 3000, aktif: true },
  { id: 'M015', kategori: 'Minuman', name: 'Jeruk Panas', price: 3000, aktif: true },
  { id: 'M016', kategori: 'Donat', name: 'Donat Keju', price: 7000, aktif: true },
  { id: 'M017', kategori: 'Donat', name: 'Donat Choco Crunchy', price: 7000, aktif: true },
  { id: 'M018', kategori: 'Donat', name: 'Donat Meses Klasik', price: 6000, aktif: true },
  { id: 'M019', kategori: 'Donat', name: 'Donat Coklat Kacang', price: 6000, aktif: true },
  { id: 'M020', kategori: 'Donat', name: 'Donat Coklat Strawberry', price: 6000, aktif: true },
  { id: 'M021', kategori: 'Donat', name: 'Donat Tiramisu', price: 6000, aktif: true },
  { id: 'M022', kategori: 'Donat', name: 'Donat Kacang Halus', price: 6000, aktif: true },
  { id: 'M023', kategori: 'Donat', name: 'Donat Polos / Gula Halus', price: 5500, aktif: true },
]

// Item belanja utama berdasarkan data-science/datasets/processed/pengeluaran_sintetis_clean.csv
export const EXPENSE_QUICK_ITEMS = [
  'Beras',
  'Bumbu racik',
  'Telur',
  'Tempe',
  'Minyak goreng',
  'Bahan donat',
  'Sayuran',
  'Ayam',
  'Sapi',
  'Nila',
  'Lele',
  'Jeruk',
  'Kemasan',
  'Parkir',
]

const RECENT_TRANSACTIONS = [
  // Hari ini (tersebar di Pagi, Siang, Sore, Malam — multi-item per nota)
  { id: 'PJ-0101-01', transaksiId: 'PJ-0101', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '08:15', namaItem: 'Soto Ayam', jumlah: 10, totalHarga: 100000, tipe: 'pemasukan' },
  { id: 'PJ-0101-02', transaksiId: 'PJ-0101', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '08:15', namaItem: 'Teh Panas', jumlah: 8, totalHarga: 24000, tipe: 'pemasukan' },
  { id: 'PJ-0102-01', transaksiId: 'PJ-0102', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(0), jam: '09:30', namaItem: 'Soto Ayam Bungkus + Nasi', jumlah: 5, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PJ-0102-02', transaksiId: 'PJ-0102', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(0), jam: '09:30', namaItem: 'Teh Es', jumlah: 8, totalHarga: 24000, tipe: 'pemasukan' },
  { id: 'PG-0001', transaksiId: 'PG-0001', tanggal: getShiftedLocalDate(0), jam: '07:20', namaItem: 'Ayam & bumbu racik', jumlah: 1, totalHarga: 148000, tipe: 'pengeluaran' },
  { id: 'PJ-0103-01', transaksiId: 'PJ-0103', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '12:20', namaItem: 'Ayam Sambal', jumlah: 9, totalHarga: 153000, tipe: 'pemasukan' },
  { id: 'PJ-0104-01', transaksiId: 'PJ-0104', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(0), jam: '13:10', namaItem: 'Soto Sapi', jumlah: 8, totalHarga: 112000, tipe: 'pemasukan' },
  { id: 'PG-0002', transaksiId: 'PG-0002', tanggal: getShiftedLocalDate(0), jam: '11:45', namaItem: 'Sayuran & jeruk', jumlah: 1, totalHarga: 54000, tipe: 'pengeluaran' },
  { id: 'PJ-0105-01', transaksiId: 'PJ-0105', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '16:15', namaItem: 'Pecel Lele', jumlah: 7, totalHarga: 91000, tipe: 'pemasukan' },
  { id: 'PJ-0105-02', transaksiId: 'PJ-0105', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '16:15', namaItem: 'Donat Choco Crunchy', jumlah: 6, totalHarga: 42000, tipe: 'pemasukan' },
  { id: 'PG-0003', transaksiId: 'PG-0003', tanggal: getShiftedLocalDate(0), jam: '15:40', namaItem: 'Kemasan & bahan donat', jumlah: 1, totalHarga: 46000, tipe: 'pengeluaran' },
  { id: 'PJ-0106-01', transaksiId: 'PJ-0106', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(0), jam: '19:25', namaItem: 'Nasi Goreng Teri Hijau', jumlah: 6, totalHarga: 120000, tipe: 'pemasukan' },
  { id: 'PJ-0107-01', transaksiId: 'PJ-0107', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(0), jam: '20:10', namaItem: 'Teh Es', jumlah: 12, totalHarga: 36000, tipe: 'pemasukan' },

  // 1-6 hari lalu (Minggu Ini)
  { id: 'PJ-0108-01', transaksiId: 'PJ-0108', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(1), jam: '12:15', namaItem: 'Soto Sapi', jumlah: 12, totalHarga: 168000, tipe: 'pemasukan' },
  { id: 'PJ-0109-01', transaksiId: 'PJ-0109', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(1), jam: '17:30', namaItem: 'Pecel Lele', jumlah: 10, totalHarga: 130000, tipe: 'pemasukan' },
  { id: 'PJ-0109-02', transaksiId: 'PJ-0109', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(1), jam: '17:30', namaItem: 'Jeruk Es', jumlah: 14, totalHarga: 42000, tipe: 'pemasukan' },
  { id: 'PJ-0110-01', transaksiId: 'PJ-0110', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(1), jam: '19:00', namaItem: 'Soto Ayam Pisah', jumlah: 8, totalHarga: 104000, tipe: 'pemasukan' },
  { id: 'PG-0004', transaksiId: 'PG-0004', tanggal: getShiftedLocalDate(1), jam: '08:00', namaItem: 'Beras', jumlah: 1, totalHarga: 135000, tipe: 'pengeluaran' },

  { id: 'PJ-0111-01', transaksiId: 'PJ-0111', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(2), jam: '09:10', namaItem: 'Soto Ayam', jumlah: 16, totalHarga: 160000, tipe: 'pemasukan' },
  { id: 'PJ-0112-01', transaksiId: 'PJ-0112', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(2), jam: '12:50', namaItem: 'Ayam Sambal', jumlah: 10, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PJ-0113-01', transaksiId: 'PJ-0113', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(2), jam: '15:10', namaItem: 'Donat Keju', jumlah: 8, totalHarga: 56000, tipe: 'pemasukan' },
  { id: 'PJ-0114-01', transaksiId: 'PJ-0114', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(2), jam: '19:15', namaItem: 'Teh Es', jumlah: 19, totalHarga: 57000, tipe: 'pemasukan' },
  { id: 'PG-0005', transaksiId: 'PG-0005', tanggal: getShiftedLocalDate(2), jam: '07:45', namaItem: 'Telur & tempe', jumlah: 1, totalHarga: 95000, tipe: 'pengeluaran' },

  { id: 'PJ-0115-01', transaksiId: 'PJ-0115', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(3), jam: '09:00', namaItem: 'Soto Ayam', jumlah: 20, totalHarga: 200000, tipe: 'pemasukan' },
  { id: 'PJ-0116-01', transaksiId: 'PJ-0116', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(3), jam: '11:30', namaItem: 'Soto Ayam Pisah', jumlah: 9, totalHarga: 117000, tipe: 'pemasukan' },
  { id: 'PJ-0117-01', transaksiId: 'PJ-0117', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(3), jam: '12:40', namaItem: 'Nila Sambal', jumlah: 12, totalHarga: 204000, tipe: 'pemasukan' },
  { id: 'PJ-0118-01', transaksiId: 'PJ-0118', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(3), jam: '15:20', namaItem: 'Teh Es', jumlah: 18, totalHarga: 54000, tipe: 'pemasukan' },
  { id: 'PJ-0119-01', transaksiId: 'PJ-0119', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(3), jam: '18:10', namaItem: 'Donat Meses Klasik', jumlah: 10, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PJ-0120-01', transaksiId: 'PJ-0120', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(3), jam: '19:50', namaItem: 'Nasi Goreng Telur', jumlah: 10, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PJ-0121-01', transaksiId: 'PJ-0121', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(3), jam: '20:30', namaItem: 'Jeruk Es', jumlah: 12, totalHarga: 36000, tipe: 'pemasukan' },
  { id: 'PG-0006', transaksiId: 'PG-0006', tanggal: getShiftedLocalDate(3), jam: '08:30', namaItem: 'Minyak goreng & kemasan', jumlah: 1, totalHarga: 168000, tipe: 'pengeluaran' },

  { id: 'PJ-0122-01', transaksiId: 'PJ-0122', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(4), jam: '09:40', namaItem: 'Soto Ayam', jumlah: 15, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PJ-0123-01', transaksiId: 'PJ-0123', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(4), jam: '13:05', namaItem: 'Jeruk Es', jumlah: 14, totalHarga: 42000, tipe: 'pemasukan' },
  { id: 'PJ-0124-01', transaksiId: 'PJ-0124', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(4), jam: '18:20', namaItem: 'Pecel Lele', jumlah: 13, totalHarga: 169000, tipe: 'pemasukan' },
  { id: 'PG-0007', transaksiId: 'PG-0007', tanggal: getShiftedLocalDate(4), jam: '07:15', namaItem: 'Sayuran & bumbu racik', jumlah: 1, totalHarga: 112000, tipe: 'pengeluaran' },

  { id: 'PJ-0125-01', transaksiId: 'PJ-0125', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(5), jam: '10:00', namaItem: 'Soto Ayam', jumlah: 17, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PJ-0126-01', transaksiId: 'PJ-0126', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(5), jam: '14:20', namaItem: 'Teh Es', jumlah: 20, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PJ-0127-01', transaksiId: 'PJ-0127', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(5), jam: '18:45', namaItem: 'Nila Sambal', jumlah: 8, totalHarga: 136000, tipe: 'pemasukan' },
  { id: 'PG-0008', transaksiId: 'PG-0008', tanggal: getShiftedLocalDate(5), jam: '07:30', namaItem: 'Nila & lele', jumlah: 1, totalHarga: 145000, tipe: 'pengeluaran' },

  { id: 'PJ-0128-01', transaksiId: 'PJ-0128', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(6), jam: '11:30', namaItem: 'Soto Sapi', jumlah: 16, totalHarga: 224000, tipe: 'pemasukan' },
  { id: 'PJ-0129-01', transaksiId: 'PJ-0129', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(6), jam: '13:15', namaItem: 'Ayam Sambal', jumlah: 11, totalHarga: 187000, tipe: 'pemasukan' },
  { id: 'PJ-0130-01', transaksiId: 'PJ-0130', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(6), jam: '16:50', namaItem: 'Teh Es', jumlah: 24, totalHarga: 72000, tipe: 'pemasukan' },
  { id: 'PG-0009', transaksiId: 'PG-0009', tanggal: getShiftedLocalDate(6), jam: '07:00', namaItem: 'Sapi', jumlah: 1, totalHarga: 240000, tipe: 'pengeluaran' },

  // 7-28 hari lalu (Bulan Ini — cakupan padat untuk Area Chart)
  { id: 'PJ-0131-01', transaksiId: 'PJ-0131', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(7), jam: '12:00', namaItem: 'Soto Ayam', jumlah: 19, totalHarga: 190000, tipe: 'pemasukan' },
  { id: 'PJ-0132-01', transaksiId: 'PJ-0132', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(7), jam: '13:30', namaItem: 'Ayam Sambal', jumlah: 9, totalHarga: 153000, tipe: 'pemasukan' },
  { id: 'PG-0010', transaksiId: 'PG-0010', tanggal: getShiftedLocalDate(7), jam: '08:00', namaItem: 'Ayam & sayuran', jumlah: 1, totalHarga: 132000, tipe: 'pengeluaran' },

  { id: 'PJ-0133-01', transaksiId: 'PJ-0133', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(8), jam: '11:45', namaItem: 'Soto Sapi', jumlah: 12, totalHarga: 168000, tipe: 'pemasukan' },
  { id: 'PJ-0134-01', transaksiId: 'PJ-0134', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(8), jam: '19:00', namaItem: 'Pecel Lele', jumlah: 14, totalHarga: 182000, tipe: 'pemasukan' },
  { id: 'PG-0011', transaksiId: 'PG-0011', tanggal: getShiftedLocalDate(8), jam: '07:50', namaItem: 'Bumbu racik & minyak goreng', jumlah: 1, totalHarga: 118000, tipe: 'pengeluaran' },

  { id: 'PJ-0135-01', transaksiId: 'PJ-0135', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(9), jam: '12:30', namaItem: 'Soto Ayam', jumlah: 21, totalHarga: 210000, tipe: 'pemasukan' },
  { id: 'PJ-0136-01', transaksiId: 'PJ-0136', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(9), jam: '19:40', namaItem: 'Nasi Goreng Telur', jumlah: 12, totalHarga: 180000, tipe: 'pemasukan' },
  { id: 'PG-0012', transaksiId: 'PG-0012', tanggal: getShiftedLocalDate(9), jam: '07:35', namaItem: 'Ayam & bumbu racik', jumlah: 1, totalHarga: 152000, tipe: 'pengeluaran' },

  { id: 'PJ-0137-01', transaksiId: 'PJ-0137', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(10), jam: '12:15', namaItem: 'Nila Sambal', jumlah: 15, totalHarga: 255000, tipe: 'pemasukan' },
  { id: 'PJ-0138-01', transaksiId: 'PJ-0138', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(10), jam: '15:10', namaItem: 'Teh Es', jumlah: 26, totalHarga: 78000, tipe: 'pemasukan' },
  { id: 'PG-0013', transaksiId: 'PG-0013', tanggal: getShiftedLocalDate(10), jam: '08:15', namaItem: 'Nila', jumlah: 1, totalHarga: 165000, tipe: 'pengeluaran' },

  { id: 'PJ-0139-01', transaksiId: 'PJ-0139', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(11), jam: '11:20', namaItem: 'Soto Ayam', jumlah: 20, totalHarga: 200000, tipe: 'pemasukan' },
  { id: 'PJ-0140-01', transaksiId: 'PJ-0140', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(11), jam: '18:30', namaItem: 'Pecel Lele', jumlah: 11, totalHarga: 143000, tipe: 'pemasukan' },
  { id: 'PG-0014', transaksiId: 'PG-0014', tanggal: getShiftedLocalDate(11), jam: '07:20', namaItem: 'Lele & tempe', jumlah: 1, totalHarga: 110000, tipe: 'pengeluaran' },

  { id: 'PJ-0141-01', transaksiId: 'PJ-0141', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(12), jam: '10:10', namaItem: 'Soto Ayam', jumlah: 26, totalHarga: 260000, tipe: 'pemasukan' },
  { id: 'PJ-0142-01', transaksiId: 'PJ-0142', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(12), jam: '12:10', namaItem: 'Soto Ayam Bungkus + Nasi', jumlah: 10, totalHarga: 120000, tipe: 'pemasukan' },
  { id: 'PJ-0143-01', transaksiId: 'PJ-0143', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(12), jam: '13:40', namaItem: 'Soto Sapi', jumlah: 9, totalHarga: 126000, tipe: 'pemasukan' },
  { id: 'PJ-0144-01', transaksiId: 'PJ-0144', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(12), jam: '16:15', namaItem: 'Teh Panas', jumlah: 14, totalHarga: 42000, tipe: 'pemasukan' },
  { id: 'PJ-0145-01', transaksiId: 'PJ-0145', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(12), jam: '19:20', namaItem: 'Nasi Goreng Telur', jumlah: 8, totalHarga: 120000, tipe: 'pemasukan' },
  { id: 'PG-0015', transaksiId: 'PG-0015', tanggal: getShiftedLocalDate(12), jam: '07:05', namaItem: 'Beras & minyak goreng', jumlah: 1, totalHarga: 295000, tipe: 'pengeluaran' },

  { id: 'PJ-0146-01', transaksiId: 'PJ-0146', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(13), jam: '12:00', namaItem: 'Ayam Sambal', jumlah: 12, totalHarga: 204000, tipe: 'pemasukan' },
  { id: 'PJ-0147-01', transaksiId: 'PJ-0147', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(13), jam: '14:15', namaItem: 'Jeruk Es', jumlah: 18, totalHarga: 54000, tipe: 'pemasukan' },
  { id: 'PG-0016', transaksiId: 'PG-0016', tanggal: getShiftedLocalDate(13), jam: '08:10', namaItem: 'Ayam & jeruk', jumlah: 1, totalHarga: 140000, tipe: 'pengeluaran' },

  { id: 'PJ-0148-01', transaksiId: 'PJ-0148', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(14), jam: '10:30', namaItem: 'Soto Ayam', jumlah: 22, totalHarga: 220000, tipe: 'pemasukan' },
  { id: 'PJ-0149-01', transaksiId: 'PJ-0149', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(14), jam: '19:10', namaItem: 'Nila Sambal', jumlah: 10, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PG-0017', transaksiId: 'PG-0017', tanggal: getShiftedLocalDate(14), jam: '07:40', namaItem: 'Bumbu racik & nila', jumlah: 1, totalHarga: 158000, tipe: 'pengeluaran' },

  { id: 'PJ-0150-01', transaksiId: 'PJ-0150', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(15), jam: '12:35', namaItem: 'Ayam Sambal', jumlah: 14, totalHarga: 238000, tipe: 'pemasukan' },
  { id: 'PJ-0151-01', transaksiId: 'PJ-0151', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(15), jam: '16:20', namaItem: 'Teh Es', jumlah: 25, totalHarga: 75000, tipe: 'pemasukan' },
  { id: 'PG-0018', transaksiId: 'PG-0018', tanggal: getShiftedLocalDate(15), jam: '07:30', namaItem: 'Sapi & telur', jumlah: 1, totalHarga: 215000, tipe: 'pengeluaran' },

  { id: 'PJ-0152-01', transaksiId: 'PJ-0152', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(17), jam: '11:50', namaItem: 'Soto Sapi', jumlah: 18, totalHarga: 252000, tipe: 'pemasukan' },
  { id: 'PJ-0153-01', transaksiId: 'PJ-0153', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(17), jam: '19:30', namaItem: 'Nasi Goreng Telur', jumlah: 13, totalHarga: 195000, tipe: 'pemasukan' },
  { id: 'PG-0019', transaksiId: 'PG-0019', tanggal: getShiftedLocalDate(17), jam: '08:00', namaItem: 'Sapi & telur', jumlah: 1, totalHarga: 185000, tipe: 'pengeluaran' },

  { id: 'PJ-0154-01', transaksiId: 'PJ-0154', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(18), jam: '12:20', namaItem: 'Soto Ayam', jumlah: 24, totalHarga: 240000, tipe: 'pemasukan' },
  { id: 'PG-0020', transaksiId: 'PG-0020', tanggal: getShiftedLocalDate(18), jam: '07:45', namaItem: 'Ayam & bumbu racik', jumlah: 1, totalHarga: 120000, tipe: 'pengeluaran' },

  { id: 'PJ-0155-01', transaksiId: 'PJ-0155', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(20), jam: '10:15', namaItem: 'Soto Ayam', jumlah: 19, totalHarga: 190000, tipe: 'pemasukan' },
  { id: 'PJ-0156-01', transaksiId: 'PJ-0156', namaPembeli: 'ShopeeFood', tanggal: getShiftedLocalDate(20), jam: '18:15', namaItem: 'Pecel Lele', jumlah: 18, totalHarga: 234000, tipe: 'pemasukan' },
  { id: 'PG-0021', transaksiId: 'PG-0021', tanggal: getShiftedLocalDate(20), jam: '07:30', namaItem: 'Lele & kemasan', jumlah: 1, totalHarga: 175000, tipe: 'pengeluaran' },

  { id: 'PJ-0157-01', transaksiId: 'PJ-0157', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(22), jam: '12:40', namaItem: 'Ayam Sambal', jumlah: 16, totalHarga: 272000, tipe: 'pemasukan' },
  { id: 'PJ-0158-01', transaksiId: 'PJ-0158', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(22), jam: '14:00', namaItem: 'Teh Es', jumlah: 28, totalHarga: 84000, tipe: 'pemasukan' },
  { id: 'PG-0022', transaksiId: 'PG-0022', tanggal: getShiftedLocalDate(22), jam: '07:25', namaItem: 'Ayam & bahan donat', jumlah: 1, totalHarga: 160000, tipe: 'pengeluaran' },

  { id: 'PJ-0159-01', transaksiId: 'PJ-0159', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(24), jam: '11:30', namaItem: 'Soto Ayam', jumlah: 25, totalHarga: 250000, tipe: 'pemasukan' },
  { id: 'PJ-0160-01', transaksiId: 'PJ-0160', namaPembeli: 'GoFood', tanggal: getShiftedLocalDate(24), jam: '18:50', namaItem: 'Nila Sambal', jumlah: 11, totalHarga: 187000, tipe: 'pemasukan' },
  { id: 'PG-0023', transaksiId: 'PG-0023', tanggal: getShiftedLocalDate(24), jam: '08:05', namaItem: 'Nila & bumbu racik', jumlah: 1, totalHarga: 190000, tipe: 'pengeluaran' },

  { id: 'PJ-0161-01', transaksiId: 'PJ-0161', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(26), jam: '12:15', namaItem: 'Soto Sapi', jumlah: 15, totalHarga: 210000, tipe: 'pemasukan' },
  { id: 'PJ-0162-01', transaksiId: 'PJ-0162', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(26), jam: '19:20', namaItem: 'Pecel Lele', jumlah: 14, totalHarga: 182000, tipe: 'pemasukan' },
  { id: 'PG-0024', transaksiId: 'PG-0024', tanggal: getShiftedLocalDate(26), jam: '07:45', namaItem: 'Beras & sayuran', jumlah: 1, totalHarga: 155000, tipe: 'pengeluaran' },

  { id: 'PJ-0163-01', transaksiId: 'PJ-0163', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(28), jam: '12:00', namaItem: 'Soto Ayam', jumlah: 23, totalHarga: 230000, tipe: 'pemasukan' },
  { id: 'PJ-0164-01', transaksiId: 'PJ-0164', namaPembeli: 'Umum', tanggal: getShiftedLocalDate(28), jam: '16:30', namaItem: 'Jeruk Es', jumlah: 20, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PG-0025', transaksiId: 'PG-0025', tanggal: getShiftedLocalDate(28), jam: '07:30', namaItem: 'Ayam, beras & parkir', jumlah: 1, totalHarga: 168000, tipe: 'pengeluaran' },
]

function buildEarlierYearTransactions() {
  const today = new Date()
  const year = today.getFullYear()
  const currentMonth = today.getMonth()
  const cutoffDate = getShiftedLocalDate(29)
  const items = []

  const monthlyVolumes = [
    { soto: 380, ayam: 195, teh: 410, lele: 170, belanja: 4150000 },
    { soto: 350, ayam: 180, teh: 390, lele: 160, belanja: 3890000 },
    { soto: 420, ayam: 215, teh: 450, lele: 185, belanja: 4480000 },
    { soto: 395, ayam: 205, teh: 430, lele: 175, belanja: 4260000 },
    { soto: 445, ayam: 230, teh: 475, lele: 195, belanja: 4690000 },
    { soto: 410, ayam: 210, teh: 440, lele: 180, belanja: 4350000 },
    { soto: 435, ayam: 220, teh: 460, lele: 190, belanja: 4520000 },
    { soto: 460, ayam: 235, teh: 485, lele: 205, belanja: 4780000 },
    { soto: 425, ayam: 215, teh: 450, lele: 188, belanja: 4410000 },
    { soto: 470, ayam: 245, teh: 500, lele: 210, belanja: 4890000 },
    { soto: 455, ayam: 230, teh: 480, lele: 200, belanja: 4710000 },
    { soto: 490, ayam: 250, teh: 515, lele: 215, belanja: 4960000 },
  ]

  for (let monthIdx = 0; monthIdx <= currentMonth; monthIdx += 1) {
    const monthStr = String(monthIdx + 1).padStart(2, '0')
    const sampleDate = `${year}-${monthStr}-10`
    if (sampleDate >= cutoffDate) continue

    const vol = monthlyVolumes[monthIdx % monthlyVolumes.length]
    const prefix = `Y${monthStr}`

    items.push(
      { id: `${prefix}-PJ1`, transaksiId: `${prefix}-PJ1`, namaPembeli: 'Umum', tanggal: `${year}-${monthStr}-05`, jam: '12:00', namaItem: 'Soto Ayam', jumlah: vol.soto, totalHarga: vol.soto * 10000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ2`, transaksiId: `${prefix}-PJ2`, namaPembeli: 'Umum', tanggal: `${year}-${monthStr}-10`, jam: '13:00', namaItem: 'Ayam Sambal', jumlah: vol.ayam, totalHarga: vol.ayam * 17000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ3`, transaksiId: `${prefix}-PJ3`, namaPembeli: 'Umum', tanggal: `${year}-${monthStr}-15`, jam: '14:30', namaItem: 'Teh Es', jumlah: vol.teh, totalHarga: vol.teh * 3000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ4`, transaksiId: `${prefix}-PJ4`, namaPembeli: 'GoFood', tanggal: `${year}-${monthStr}-20`, jam: '18:30', namaItem: 'Pecel Lele', jumlah: vol.lele, totalHarga: vol.lele * 13000, tipe: 'pemasukan' },
      { id: `${prefix}-PG1`, transaksiId: `${prefix}-PG1`, tanggal: `${year}-${monthStr}-08`, jam: '08:00', namaItem: 'Belanja bahan baku bulanan', jumlah: 1, totalHarga: vol.belanja, tipe: 'pengeluaran' },
    )
  }

  return items
}

export const SAMPLE_TRANSACTIONS = [
  ...RECENT_TRANSACTIONS,
  ...buildEarlierYearTransactions(),
]

// Contoh ulasan diselaraskan dengan skema & domain dataset sentimen V5:
// - Klasifikasi sentimen biner: 'positif' | 'negatif' (tanpa 'netral')
// - Sumber aktual & operasional: 'Google Maps', 'GoFood', 'Manual'
// - Mendukung namaPelanggan & rating opsional (null) seperti data aktual DS
// - Mencakup 6 aspek pengalaman makan: rasa, harga, porsi, pelayanan, tempat, pesan antar
export const SAMPLE_REVIEWS = [
  {
    id: 'REV-001',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Kuah soto ayam batoknya gurih segar, suwiran ayamnya nggak pelit, dan tempatnya adem nyaman buat makan siang.',
    sentimen: 'positif',
    confidence: 0.96,
    tanggal: getShiftedLocalDate(0),
  },
  {
    id: 'REV-002',
    sumber: 'GoFood',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Pesan antar ayam sambal sama teh es datang masih hangat, bungkus rapi nggak bocor, harganya juga ramah di kantong.',
    sentimen: 'positif',
    confidence: 0.95,
    tanggal: getShiftedLocalDate(0),
  },
  {
    id: 'REV-003',
    sumber: 'GoFood',
    namaPelanggan: null,
    rating: 1,
    isiUlasan: 'Pesan ayam sambal lewat pesan antar tapi yang datang malah ikan, semoga lebih teliti cek pesanan sebelum dikirim.',
    sentimen: 'negatif',
    confidence: 0.94,
    tanggal: getShiftedLocalDate(1),
  },
  {
    id: 'REV-004',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Soto sapi pisahnya mantap, daging empuk dan porsinya bikin kenyang. Penjualnya ramah banget pas melayani.',
    sentimen: 'positif',
    confidence: 0.95,
    tanggal: getShiftedLocalDate(2),
  },
  {
    id: 'REV-005',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: null,
    isiUlasan: 'Tempatnya tenang mirip kafe depan rumah, cocok buat santai sambil sarapan soto. Pelayanannya cepat dan ramah.',
    sentimen: 'positif',
    confidence: 0.93,
    tanggal: getShiftedLocalDate(3),
  },
  {
    id: 'REV-006',
    sumber: 'GoFood',
    namaPelanggan: null,
    rating: 4,
    isiUlasan: 'Pecel lelenya garing, sambalnya pas di lidah, porsi nasi cukup dan harganya terjangkau.',
    sentimen: 'positif',
    confidence: 0.92,
    tanggal: getShiftedLocalDate(4),
  },
  {
    id: 'REV-007',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 2,
    isiUlasan: 'Antrean agak lama pas jam makan siang, sampai meja penuh dan donat keju sudah habis duluan.',
    sentimen: 'negatif',
    confidence: 0.9,
    tanggal: getShiftedLocalDate(5),
  },
  {
    id: 'REV-008',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Nila sambalnya juara! Bumbunya meresap, mangkuk batok kelapanya unik, harga pas untuk mahasiswa.',
    sentimen: 'positif',
    confidence: 0.96,
    tanggal: getShiftedLocalDate(6),
  },
  {
    id: 'REV-009',
    sumber: 'Manual',
    namaPelanggan: 'Pelanggan Tetap',
    rating: 5,
    isiUlasan: 'Nasi goreng teri hijaunya wangi dan nggak terlalu asin, porsi banyak, pelayanan selalu sigap.',
    sentimen: 'positif',
    confidence: 0.94,
    tanggal: getShiftedLocalDate(9),
  },
  {
    id: 'REV-010',
    sumber: 'GoFood',
    namaPelanggan: null,
    rating: 2,
    isiUlasan: 'Nasi goreng telur hari ini agak berminyak dan sambal penyetan sempat tertinggal di bungkus pesan antar.',
    sentimen: 'negatif',
    confidence: 0.91,
    tanggal: getShiftedLocalDate(12),
  },
  {
    id: 'REV-011',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Warung bersih, suasana nyaman, donat choco crunchy dan jeruk esnya segar. Bakal langganan terus.',
    sentimen: 'positif',
    confidence: 0.95,
    tanggal: getShiftedLocalDate(15),
  },
  {
    id: 'REV-012',
    sumber: 'Manual',
    namaPelanggan: 'Rombongan Keluarga',
    rating: 5,
    isiUlasan: 'Makan sekeluarga puas semua, soto ayam dan penyetan disajikan hangat dan cepat meski ramai.',
    sentimen: 'positif',
    confidence: 0.94,
    tanggal: getShiftedLocalDate(20),
  },
  {
    id: 'REV-013',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Harga murah meriah dengan rasa seenak ini, tempat duduk rapi dan parkir motor gampang.',
    sentimen: 'positif',
    confidence: 0.93,
    tanggal: getShiftedLocalDate(25),
  },
  {
    id: 'REV-014',
    sumber: 'GoFood',
    namaPelanggan: null,
    rating: 2,
    isiUlasan: 'Tutup minuman teh es agak longgar waktu pengiriman sehingga sedikit tumpah di plastik.',
    sentimen: 'negatif',
    confidence: 0.89,
    tanggal: getShiftedLocalDate(34),
  },
  {
    id: 'REV-015',
    sumber: 'Google Maps',
    namaPelanggan: null,
    rating: 5,
    isiUlasan: 'Langganan sarapan pagi di sini, kuah soto batoknya hangat dan rempahnya terasa banget.',
    sentimen: 'positif',
    confidence: 0.96,
    tanggal: getShiftedLocalDate(42),
  },
]
