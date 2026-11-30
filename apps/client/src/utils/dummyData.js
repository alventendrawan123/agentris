import { getShiftedLocalDate } from './date'

export const SAMPLE_MENUS = [
  { id: 'M001', name: 'Soto Ayam', price: 10000 },
  { id: 'M003', name: 'Soto Sapi', price: 14000 },
  { id: 'M007', name: 'Nila Sambal', price: 17000 },
  { id: 'M008', name: 'Ayam Sambal', price: 17000 },
  { id: 'M009', name: 'Pecel Lele', price: 13000 },
  { id: 'M011', name: 'Nasi Goreng Telur', price: 15000 },
  { id: 'M012', name: 'Teh Es', price: 3000 },
  { id: 'M014', name: 'Jeruk Es', price: 3000 },
]

export const EXPENSE_QUICK_ITEMS = [
  'Ayam',
  'Nila',
  'Lele',
  'Sapi',
  'Telur',
  'Beras',
  'Minyak goreng',
  'Bumbu racik',
  'Tempe',
  'Sayuran',
  'Gas LPG',
  'Parkir',
]

export const SAMPLE_TRANSACTIONS = [
  { id: 'PJ-01', tanggal: getShiftedLocalDate(0), namaItem: 'Soto Ayam', jumlah: 18, totalHarga: 180000, tipe: 'pemasukan' },
  { id: 'PJ-02', tanggal: getShiftedLocalDate(0), namaItem: 'Teh Es', jumlah: 22, totalHarga: 66000, tipe: 'pemasukan' },
  { id: 'PJ-03', tanggal: getShiftedLocalDate(0), namaItem: 'Ayam Sambal', jumlah: 9, totalHarga: 153000, tipe: 'pemasukan' },
  { id: 'PG-01', tanggal: getShiftedLocalDate(0), namaItem: 'Ayam 4 kg', jumlah: 1, totalHarga: 148000, tipe: 'pengeluaran' },
  { id: 'PG-02', tanggal: getShiftedLocalDate(0), namaItem: 'Bumbu racik & sayuran', jumlah: 1, totalHarga: 42000, tipe: 'pengeluaran' },

  { id: 'PJ-04', tanggal: getShiftedLocalDate(1), namaItem: 'Soto Sapi', jumlah: 14, totalHarga: 196000, tipe: 'pemasukan' },
  { id: 'PJ-05', tanggal: getShiftedLocalDate(1), namaItem: 'Pecel Lele', jumlah: 11, totalHarga: 143000, tipe: 'pemasukan' },
  { id: 'PJ-06', tanggal: getShiftedLocalDate(1), namaItem: 'Jeruk Es', jumlah: 15, totalHarga: 45000, tipe: 'pemasukan' },
  { id: 'PG-03', tanggal: getShiftedLocalDate(1), namaItem: 'Beras 10 kg', jumlah: 1, totalHarga: 135000, tipe: 'pengeluaran' },

  { id: 'PJ-07', tanggal: getShiftedLocalDate(3), namaItem: 'Soto Ayam', jumlah: 24, totalHarga: 240000, tipe: 'pemasukan' },
  { id: 'PJ-08', tanggal: getShiftedLocalDate(3), namaItem: 'Nila Sambal', jumlah: 12, totalHarga: 204000, tipe: 'pemasukan' },
  { id: 'PJ-09', tanggal: getShiftedLocalDate(3), namaItem: 'Nasi Goreng Telur', jumlah: 10, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PG-04', tanggal: getShiftedLocalDate(3), namaItem: 'Minyak goreng & gas LPG', jumlah: 1, totalHarga: 98000, tipe: 'pengeluaran' },

  { id: 'PJ-10', tanggal: getShiftedLocalDate(5), namaItem: 'Soto Ayam Pisah', jumlah: 13, totalHarga: 169000, tipe: 'pemasukan' },
  { id: 'PJ-11', tanggal: getShiftedLocalDate(5), namaItem: 'Teh Panas', jumlah: 16, totalHarga: 48000, tipe: 'pemasukan' },
  { id: 'PJ-12', tanggal: getShiftedLocalDate(5), namaItem: 'Donat Meses Klasik', jumlah: 12, totalHarga: 72000, tipe: 'pemasukan' },
  { id: 'PG-05', tanggal: getShiftedLocalDate(5), namaItem: 'Nila & lele segar', jumlah: 1, totalHarga: 125000, tipe: 'pengeluaran' },

  { id: 'PJ-13', tanggal: getShiftedLocalDate(12), namaItem: 'Soto Ayam', jumlah: 31, totalHarga: 310000, tipe: 'pemasukan' },
  { id: 'PJ-14', tanggal: getShiftedLocalDate(12), namaItem: 'Nasi Goreng Teri Hijau', jumlah: 8, totalHarga: 160000, tipe: 'pemasukan' },
  { id: 'PJ-15', tanggal: getShiftedLocalDate(12), namaItem: 'Soto Sapi Pisah', jumlah: 9, totalHarga: 144000, tipe: 'pemasukan' },
  { id: 'PJ-16', tanggal: getShiftedLocalDate(15), namaItem: 'Donat Keju', jumlah: 10, totalHarga: 70000, tipe: 'pemasukan' },
  { id: 'PG-06', tanggal: getShiftedLocalDate(15), namaItem: 'Daging sapi & telur', jumlah: 1, totalHarga: 215000, tipe: 'pengeluaran' },
]
