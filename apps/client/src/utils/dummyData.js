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

const RECENT_TRANSACTIONS = [
  // Hari ini (tersebar di Pagi, Siang, Sore, Malam)
  { id: 'PJ-01', tanggal: getShiftedLocalDate(0), jam: '08:15', namaItem: 'Soto Ayam', jumlah: 14, totalHarga: 140000, tipe: 'pemasukan' },
  { id: 'PJ-02', tanggal: getShiftedLocalDate(0), jam: '09:30', namaItem: 'Teh Es', jumlah: 16, totalHarga: 48000, tipe: 'pemasukan' },
  { id: 'PG-01', tanggal: getShiftedLocalDate(0), jam: '07:20', namaItem: 'Ayam 4 kg & bumbu', jumlah: 1, totalHarga: 148000, tipe: 'pengeluaran' },
  { id: 'PJ-03', tanggal: getShiftedLocalDate(0), jam: '12:20', namaItem: 'Ayam Sambal', jumlah: 11, totalHarga: 187000, tipe: 'pemasukan' },
  { id: 'PJ-31', tanggal: getShiftedLocalDate(0), jam: '13:10', namaItem: 'Soto Sapi', jumlah: 9, totalHarga: 126000, tipe: 'pemasukan' },
  { id: 'PG-02', tanggal: getShiftedLocalDate(0), jam: '11:45', namaItem: 'Sayuran segar & jeruk', jumlah: 1, totalHarga: 54000, tipe: 'pengeluaran' },
  { id: 'PJ-32', tanggal: getShiftedLocalDate(0), jam: '16:15', namaItem: 'Pecel Lele', jumlah: 8, totalHarga: 104000, tipe: 'pemasukan' },
  { id: 'PG-13', tanggal: getShiftedLocalDate(0), jam: '15:40', namaItem: 'Gas LPG 3 kg', jumlah: 1, totalHarga: 22000, tipe: 'pengeluaran' },
  { id: 'PJ-33', tanggal: getShiftedLocalDate(0), jam: '19:25', namaItem: 'Nasi Goreng Telur', jumlah: 10, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PJ-34', tanggal: getShiftedLocalDate(0), jam: '20:10', namaItem: 'Teh Es', jumlah: 12, totalHarga: 36000, tipe: 'pemasukan' },

  // 1-6 hari lalu (Minggu Ini)
  { id: 'PJ-04', tanggal: getShiftedLocalDate(1), jam: '12:15', namaItem: 'Soto Sapi', jumlah: 14, totalHarga: 196000, tipe: 'pemasukan' },
  { id: 'PJ-05', tanggal: getShiftedLocalDate(1), jam: '17:30', namaItem: 'Pecel Lele', jumlah: 11, totalHarga: 143000, tipe: 'pemasukan' },
  { id: 'PJ-06', tanggal: getShiftedLocalDate(1), jam: '13:45', namaItem: 'Jeruk Es', jumlah: 15, totalHarga: 45000, tipe: 'pemasukan' },
  { id: 'PG-03', tanggal: getShiftedLocalDate(1), jam: '08:00', namaItem: 'Beras 10 kg', jumlah: 1, totalHarga: 135000, tipe: 'pengeluaran' },

  { id: 'PJ-17', tanggal: getShiftedLocalDate(2), jam: '09:10', namaItem: 'Soto Ayam', jumlah: 16, totalHarga: 160000, tipe: 'pemasukan' },
  { id: 'PJ-18', tanggal: getShiftedLocalDate(2), jam: '12:50', namaItem: 'Ayam Sambal', jumlah: 10, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PJ-19', tanggal: getShiftedLocalDate(2), jam: '19:15', namaItem: 'Teh Es', jumlah: 19, totalHarga: 57000, tipe: 'pemasukan' },
  { id: 'PG-07', tanggal: getShiftedLocalDate(2), jam: '07:45', namaItem: 'Telur & tempe', jumlah: 1, totalHarga: 95000, tipe: 'pengeluaran' },

  { id: 'PJ-07', tanggal: getShiftedLocalDate(3), jam: '10:20', namaItem: 'Soto Ayam', jumlah: 24, totalHarga: 240000, tipe: 'pemasukan' },
  { id: 'PJ-08', tanggal: getShiftedLocalDate(3), jam: '12:40', namaItem: 'Nila Sambal', jumlah: 12, totalHarga: 204000, tipe: 'pemasukan' },
  { id: 'PJ-09', tanggal: getShiftedLocalDate(3), jam: '19:50', namaItem: 'Nasi Goreng Telur', jumlah: 10, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PG-04', tanggal: getShiftedLocalDate(3), jam: '08:30', namaItem: 'Minyak goreng & gas LPG', jumlah: 1, totalHarga: 168000, tipe: 'pengeluaran' },

  { id: 'PJ-20', tanggal: getShiftedLocalDate(4), jam: '18:20', namaItem: 'Pecel Lele', jumlah: 13, totalHarga: 169000, tipe: 'pemasukan' },
  { id: 'PJ-21', tanggal: getShiftedLocalDate(4), jam: '09:40', namaItem: 'Soto Ayam', jumlah: 15, totalHarga: 150000, tipe: 'pemasukan' },
  { id: 'PJ-22', tanggal: getShiftedLocalDate(4), jam: '13:05', namaItem: 'Jeruk Es', jumlah: 14, totalHarga: 42000, tipe: 'pemasukan' },
  { id: 'PG-08', tanggal: getShiftedLocalDate(4), jam: '07:15', namaItem: 'Sayuran segar & cabai', jumlah: 1, totalHarga: 112000, tipe: 'pengeluaran' },

  { id: 'PJ-10', tanggal: getShiftedLocalDate(5), jam: '10:00', namaItem: 'Soto Ayam', jumlah: 17, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PJ-11', tanggal: getShiftedLocalDate(5), jam: '14:20', namaItem: 'Teh Es', jumlah: 20, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PJ-12', tanggal: getShiftedLocalDate(5), jam: '18:45', namaItem: 'Nila Sambal', jumlah: 8, totalHarga: 136000, tipe: 'pemasukan' },
  { id: 'PG-05', tanggal: getShiftedLocalDate(5), jam: '07:30', namaItem: 'Nila & lele segar', jumlah: 1, totalHarga: 145000, tipe: 'pengeluaran' },

  { id: 'PJ-23', tanggal: getShiftedLocalDate(6), jam: '11:30', namaItem: 'Soto Sapi', jumlah: 16, totalHarga: 224000, tipe: 'pemasukan' },
  { id: 'PJ-24', tanggal: getShiftedLocalDate(6), jam: '13:15', namaItem: 'Ayam Sambal', jumlah: 11, totalHarga: 187000, tipe: 'pemasukan' },
  { id: 'PJ-25', tanggal: getShiftedLocalDate(6), jam: '16:50', namaItem: 'Teh Es', jumlah: 24, totalHarga: 72000, tipe: 'pemasukan' },
  { id: 'PG-09', tanggal: getShiftedLocalDate(6), jam: '07:00', namaItem: 'Daging sapi 2 kg', jumlah: 1, totalHarga: 240000, tipe: 'pengeluaran' },

  // 7-28 hari lalu (Bulan Ini — cakupan padat untuk Area Chart)
  { id: 'PJ-35', tanggal: getShiftedLocalDate(7), jam: '12:00', namaItem: 'Soto Ayam', jumlah: 19, totalHarga: 190000, tipe: 'pemasukan' },
  { id: 'PJ-36', tanggal: getShiftedLocalDate(7), jam: '13:30', namaItem: 'Ayam Sambal', jumlah: 9, totalHarga: 153000, tipe: 'pemasukan' },
  { id: 'PG-14', tanggal: getShiftedLocalDate(7), jam: '08:00', namaItem: 'Ayam & sayuran', jumlah: 1, totalHarga: 132000, tipe: 'pengeluaran' },

  { id: 'PJ-37', tanggal: getShiftedLocalDate(8), jam: '11:45', namaItem: 'Soto Sapi', jumlah: 12, totalHarga: 168000, tipe: 'pemasukan' },
  { id: 'PJ-38', tanggal: getShiftedLocalDate(8), jam: '19:00', namaItem: 'Pecel Lele', jumlah: 14, totalHarga: 182000, tipe: 'pemasukan' },
  { id: 'PG-15', tanggal: getShiftedLocalDate(8), jam: '07:50', namaItem: 'Bumbu dapur & minyak', jumlah: 1, totalHarga: 118000, tipe: 'pengeluaran' },

  { id: 'PJ-26', tanggal: getShiftedLocalDate(9), jam: '12:30', namaItem: 'Soto Ayam', jumlah: 21, totalHarga: 210000, tipe: 'pemasukan' },
  { id: 'PJ-27', tanggal: getShiftedLocalDate(9), jam: '19:40', namaItem: 'Nasi Goreng Telur', jumlah: 12, totalHarga: 180000, tipe: 'pemasukan' },
  { id: 'PG-10', tanggal: getShiftedLocalDate(9), jam: '07:35', namaItem: 'Ayam 3 kg & bumbu', jumlah: 1, totalHarga: 152000, tipe: 'pengeluaran' },

  { id: 'PJ-39', tanggal: getShiftedLocalDate(10), jam: '12:15', namaItem: 'Nila Sambal', jumlah: 15, totalHarga: 255000, tipe: 'pemasukan' },
  { id: 'PJ-40', tanggal: getShiftedLocalDate(10), jam: '15:10', namaItem: 'Teh Es', jumlah: 26, totalHarga: 78000, tipe: 'pemasukan' },
  { id: 'PG-16', tanggal: getShiftedLocalDate(10), jam: '08:15', namaItem: 'Ikan nila segar', jumlah: 1, totalHarga: 165000, tipe: 'pengeluaran' },

  { id: 'PJ-41', tanggal: getShiftedLocalDate(11), jam: '11:20', namaItem: 'Soto Ayam', jumlah: 20, totalHarga: 200000, tipe: 'pemasukan' },
  { id: 'PJ-42', tanggal: getShiftedLocalDate(11), jam: '18:30', namaItem: 'Pecel Lele', jumlah: 11, totalHarga: 143000, tipe: 'pemasukan' },
  { id: 'PG-17', tanggal: getShiftedLocalDate(11), jam: '07:20', namaItem: 'Lele & tempe', jumlah: 1, totalHarga: 110000, tipe: 'pengeluaran' },

  { id: 'PJ-13', tanggal: getShiftedLocalDate(12), jam: '12:10', namaItem: 'Soto Ayam', jumlah: 31, totalHarga: 310000, tipe: 'pemasukan' },
  { id: 'PJ-14', tanggal: getShiftedLocalDate(12), jam: '19:20', namaItem: 'Nasi Goreng Telur', jumlah: 8, totalHarga: 120000, tipe: 'pemasukan' },
  { id: 'PJ-15', tanggal: getShiftedLocalDate(12), jam: '13:40', namaItem: 'Soto Sapi', jumlah: 9, totalHarga: 126000, tipe: 'pemasukan' },
  { id: 'PG-11', tanggal: getShiftedLocalDate(12), jam: '07:05', namaItem: 'Beras 20 kg & minyak', jumlah: 1, totalHarga: 295000, tipe: 'pengeluaran' },

  { id: 'PJ-43', tanggal: getShiftedLocalDate(13), jam: '12:00', namaItem: 'Ayam Sambal', jumlah: 12, totalHarga: 204000, tipe: 'pemasukan' },
  { id: 'PJ-44', tanggal: getShiftedLocalDate(13), jam: '14:15', namaItem: 'Jeruk Es', jumlah: 18, totalHarga: 54000, tipe: 'pemasukan' },
  { id: 'PG-18', tanggal: getShiftedLocalDate(13), jam: '08:10', namaItem: 'Ayam & jeruk peras', jumlah: 1, totalHarga: 140000, tipe: 'pengeluaran' },

  { id: 'PJ-45', tanggal: getShiftedLocalDate(14), jam: '10:30', namaItem: 'Soto Ayam', jumlah: 22, totalHarga: 220000, tipe: 'pemasukan' },
  { id: 'PJ-46', tanggal: getShiftedLocalDate(14), jam: '19:10', namaItem: 'Nila Sambal', jumlah: 10, totalHarga: 170000, tipe: 'pemasukan' },
  { id: 'PG-19', tanggal: getShiftedLocalDate(14), jam: '07:40', namaItem: 'Bahan soto & nila', jumlah: 1, totalHarga: 158000, tipe: 'pengeluaran' },

  { id: 'PJ-16', tanggal: getShiftedLocalDate(15), jam: '12:35', namaItem: 'Ayam Sambal', jumlah: 14, totalHarga: 238000, tipe: 'pemasukan' },
  { id: 'PJ-28', tanggal: getShiftedLocalDate(15), jam: '16:20', namaItem: 'Teh Es', jumlah: 25, totalHarga: 75000, tipe: 'pemasukan' },
  { id: 'PG-06', tanggal: getShiftedLocalDate(15), jam: '07:30', namaItem: 'Daging sapi & telur', jumlah: 1, totalHarga: 215000, tipe: 'pengeluaran' },

  { id: 'PJ-47', tanggal: getShiftedLocalDate(17), jam: '11:50', namaItem: 'Soto Sapi', jumlah: 18, totalHarga: 252000, tipe: 'pemasukan' },
  { id: 'PJ-48', tanggal: getShiftedLocalDate(17), jam: '19:30', namaItem: 'Nasi Goreng Telur', jumlah: 13, totalHarga: 195000, tipe: 'pemasukan' },
  { id: 'PG-20', tanggal: getShiftedLocalDate(17), jam: '08:00', namaItem: 'Daging sapi & telur', jumlah: 1, totalHarga: 185000, tipe: 'pengeluaran' },

  { id: 'PJ-49', tanggal: getShiftedLocalDate(18), jam: '12:20', namaItem: 'Soto Ayam', jumlah: 24, totalHarga: 240000, tipe: 'pemasukan' },
  { id: 'PG-21', tanggal: getShiftedLocalDate(18), jam: '07:45', namaItem: 'Ayam & bumbu racik', jumlah: 1, totalHarga: 120000, tipe: 'pengeluaran' },

  { id: 'PJ-29', tanggal: getShiftedLocalDate(20), jam: '18:15', namaItem: 'Pecel Lele', jumlah: 18, totalHarga: 234000, tipe: 'pemasukan' },
  { id: 'PJ-30', tanggal: getShiftedLocalDate(20), jam: '10:15', namaItem: 'Soto Ayam', jumlah: 19, totalHarga: 190000, tipe: 'pemasukan' },
  { id: 'PG-12', tanggal: getShiftedLocalDate(20), jam: '07:30', namaItem: 'Lele segar & gas LPG', jumlah: 1, totalHarga: 175000, tipe: 'pengeluaran' },

  { id: 'PJ-50', tanggal: getShiftedLocalDate(22), jam: '12:40', namaItem: 'Ayam Sambal', jumlah: 16, totalHarga: 272000, tipe: 'pemasukan' },
  { id: 'PJ-51', tanggal: getShiftedLocalDate(22), jam: '14:00', namaItem: 'Teh Es', jumlah: 28, totalHarga: 84000, tipe: 'pemasukan' },
  { id: 'PG-22', tanggal: getShiftedLocalDate(22), jam: '07:25', namaItem: 'Ayam & cabai rawit', jumlah: 1, totalHarga: 160000, tipe: 'pengeluaran' },

  { id: 'PJ-52', tanggal: getShiftedLocalDate(24), jam: '11:30', namaItem: 'Soto Ayam', jumlah: 25, totalHarga: 250000, tipe: 'pemasukan' },
  { id: 'PJ-53', tanggal: getShiftedLocalDate(24), jam: '18:50', namaItem: 'Nila Sambal', jumlah: 11, totalHarga: 187000, tipe: 'pemasukan' },
  { id: 'PG-23', tanggal: getShiftedLocalDate(24), jam: '08:05', namaItem: 'Nila & bahan kuah', jumlah: 1, totalHarga: 190000, tipe: 'pengeluaran' },

  { id: 'PJ-54', tanggal: getShiftedLocalDate(26), jam: '12:15', namaItem: 'Soto Sapi', jumlah: 15, totalHarga: 210000, tipe: 'pemasukan' },
  { id: 'PJ-55', tanggal: getShiftedLocalDate(26), jam: '19:20', namaItem: 'Pecel Lele', jumlah: 14, totalHarga: 182000, tipe: 'pemasukan' },
  { id: 'PG-24', tanggal: getShiftedLocalDate(26), jam: '07:45', namaItem: 'Belanja harian pasar', jumlah: 1, totalHarga: 155000, tipe: 'pengeluaran' },

  { id: 'PJ-56', tanggal: getShiftedLocalDate(28), jam: '12:00', namaItem: 'Soto Ayam', jumlah: 23, totalHarga: 230000, tipe: 'pemasukan' },
  { id: 'PJ-57', tanggal: getShiftedLocalDate(28), jam: '16:30', namaItem: 'Jeruk Es', jumlah: 20, totalHarga: 60000, tipe: 'pemasukan' },
  { id: 'PG-25', tanggal: getShiftedLocalDate(28), jam: '07:30', namaItem: 'Ayam, beras & teh', jumlah: 1, totalHarga: 168000, tipe: 'pengeluaran' },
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
      { id: `${prefix}-PJ1`, tanggal: `${year}-${monthStr}-05`, jam: '12:00', namaItem: 'Soto Ayam', jumlah: vol.soto, totalHarga: vol.soto * 10000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ2`, tanggal: `${year}-${monthStr}-10`, jam: '13:00', namaItem: 'Ayam Sambal', jumlah: vol.ayam, totalHarga: vol.ayam * 17000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ3`, tanggal: `${year}-${monthStr}-15`, jam: '14:30', namaItem: 'Teh Es', jumlah: vol.teh, totalHarga: vol.teh * 3000, tipe: 'pemasukan' },
      { id: `${prefix}-PJ4`, tanggal: `${year}-${monthStr}-20`, jam: '18:30', namaItem: 'Pecel Lele', jumlah: vol.lele, totalHarga: vol.lele * 13000, tipe: 'pemasukan' },
      { id: `${prefix}-PG1`, tanggal: `${year}-${monthStr}-08`, jam: '08:00', namaItem: 'Belanja bahan baku bulanan', jumlah: 1, totalHarga: vol.belanja, tipe: 'pengeluaran' },
    )
  }

  return items
}

export const SAMPLE_TRANSACTIONS = [
  ...RECENT_TRANSACTIONS,
  ...buildEarlierYearTransactions(),
]

export const SAMPLE_REVIEWS = [
  {
    id: 'REV-001',
    sumber: 'Google Maps',
    namaPelanggan: 'Budi Santoso',
    rating: 5,
    isiUlasan: 'Soto ayamnya gurih dan porsinya pas, pelayanan ramah banget.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(0),
  },
  {
    id: 'REV-002',
    sumber: 'GoFood',
    namaPelanggan: 'Rina Wulandari',
    rating: 5,
    isiUlasan: 'Ayam sambalnya pedas mantap, datang masih hangat dan rapi.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(0),
  },
  {
    id: 'REV-003',
    sumber: 'ShopeeFood',
    namaPelanggan: 'Dimas Pratama',
    rating: 2,
    isiUlasan: 'Antrean agak lama pas jam makan siang, es teh sempat kurang manis.',
    sentimen: 'negatif',
    tanggal: getShiftedLocalDate(1),
  },
  {
    id: 'REV-004',
    sumber: 'Google Maps',
    namaPelanggan: 'Siti Rahma',
    rating: 5,
    isiUlasan: 'Soto sapi empuk, kuah bening segar. Langganan sekeluarga!',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(2),
  },
  {
    id: 'REV-005',
    sumber: 'GoFood',
    namaPelanggan: 'Hendra Wijaya',
    rating: 4,
    isiUlasan: 'Pecel lelenya garing, sambal terasinya enak, harga bersahabat.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(3),
  },
  {
    id: 'REV-006',
    sumber: 'Google Maps',
    namaPelanggan: 'Ayu Lestari',
    rating: 3,
    isiUlasan: 'Rasa standar enak, tapi area parkir mobil agak terbatas.',
    sentimen: 'netral',
    tanggal: getShiftedLocalDate(4),
  },
  {
    id: 'REV-007',
    sumber: 'ShopeeFood',
    namaPelanggan: 'Fajar Nugroho',
    rating: 5,
    isiUlasan: 'Nila sambal juara! Bumbunya meresap sampai ke dalam.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(5),
  },
  {
    id: 'REV-008',
    sumber: 'GoFood',
    namaPelanggan: 'Nadia Putri',
    rating: 2,
    isiUlasan: 'Nasi goreng sedikit keasinan hari ini, semoga bisa dijaga rasanya.',
    sentimen: 'negatif',
    tanggal: getShiftedLocalDate(6),
  },
  {
    id: 'REV-009',
    sumber: 'Google Maps',
    namaPelanggan: 'Agus Setiawan',
    rating: 5,
    isiUlasan: 'Warung bersih, cepat disajikan, harga ramah di kantong.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(10),
  },
  {
    id: 'REV-010',
    sumber: 'GoFood',
    namaPelanggan: 'Dewi Kartika',
    rating: 5,
    isiUlasan: 'Porsi soto dan lauk selalu konsisten enak dari dulu.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(14),
  },
  {
    id: 'REV-011',
    sumber: 'Google Maps',
    namaPelanggan: 'Yusuf Hakim',
    rating: 2,
    isiUlasan: 'Sambal sempat tertinggal di pesanan bungkus saya.',
    sentimen: 'negatif',
    tanggal: getShiftedLocalDate(18),
  },
  {
    id: 'REV-012',
    sumber: 'ShopeeFood',
    namaPelanggan: 'Mega Permata',
    rating: 4,
    isiUlasan: 'Jeruk es segar dan ayam sambalnya selalu nagih.',
    sentimen: 'positif',
    tanggal: getShiftedLocalDate(22),
  },
]
