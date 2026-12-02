export const CHAT_SUGGESTIONS = [
  'Terjual 3 soto ayam & 2 teh es',
  'Belanja ayam 2 kg 74rb',
  'Rekap pemasukan hari ini',
  'Menu terlaris minggu ini',
  'Pengeluaran bulan ini berapa?',
]

const ACTION_PATTERN =
  /\b(tambah|tambahkan|catat|catatan|terjual|jual|beli|belanja|pemasukan|pengeluaran)\b/i

const DEMO_ACTIONS = {
  'Terjual 3 soto ayam & 2 teh es': {
    promptText: 'Sebelum dicatat, mohon konfirmasi detail pemasukan berikut:',
    title: 'Tambah catatan pemasukan?',
    description: '3x Soto Ayam (Rp30.000), 2x Teh Es (Rp6.000) • Total Rp36.000',
    summary: 'Catatan pemasukan (Rp36.000)',
    approvedReply:
      'Pemasukan berhasil dicatat untuk hari ini:\n\n- 3x Soto Ayam (Rp30.000)\n- 2x Teh Es (Rp6.000)\n\nTotal pemasukan: Rp36.000.',
    rejectedReply: 'Baik, pencatatan pemasukan dibatalkan.',
  },
  'Belanja ayam 2 kg 74rb': {
    promptText: 'Sebelum dicatat, mohon konfirmasi detail pengeluaran berikut:',
    title: 'Tambah catatan pengeluaran?',
    description: 'Ayam 2 kg • Rp74.000 (hari ini)',
    summary: 'Catatan pengeluaran Ayam 2 kg (Rp74.000)',
    approvedReply:
      'Pengeluaran berhasil dicatat untuk hari ini:\n\n- Ayam 2 kg: Rp74.000',
    rejectedReply: 'Baik, pencatatan pengeluaran dibatalkan.',
  },
}

const DEMO_REPLIES = {
  'Rekap pemasukan hari ini':
    'Ringkasan hari ini:\n\n- Total pemasukan: Rp320.000\n- Jumlah transaksi: 14 nota',
  'Menu terlaris minggu ini':
    'Menu terlaris minggu ini:\n\n- Soto Ayam: 115 porsi\n- Teh Es: 98 gelas',
  'Pengeluaran bulan ini berapa?':
    'Total pengeluaran bulan ini mencapai Rp3.691.500 (43,4% dari total pemasukan).',
}

export function buildAssistantResponse(text) {
  if (DEMO_ACTIONS[text]) {
    const action = DEMO_ACTIONS[text]
    return {
      content: action.promptText,
      confirmation: {
        title: action.title,
        description: action.description,
        summary: action.summary,
        status: 'pending',
        approvedReply: action.approvedReply,
        rejectedReply: action.rejectedReply,
      },
    }
  }

  if (DEMO_REPLIES[text]) {
    return { content: DEMO_REPLIES[text] }
  }

  if (ACTION_PATTERN.test(text)) {
    const isExpense = /\b(beli|belanja|pengeluaran)\b/i.test(text)
    const jenis = isExpense ? 'pengeluaran' : 'pemasukan'

    return {
      content: `Sebelum dicatat, mohon konfirmasi permintaan ${jenis} berikut:`,
      confirmation: {
        title: `Tambah catatan ${jenis}?`,
        description: text,
        summary: `Catatan ${jenis} (${text})`,
        status: 'pending',
        approvedReply: `Catatan ${jenis} "${text}" berhasil disimpan.`,
        rejectedReply: `Baik, pencatatan ${jenis} dibatalkan.`,
      },
    }
  }

  return {
    content: `Pesan "${text}" diterima. Siap dihubungkan ke endpoint chat Agentris.`,
  }
}
