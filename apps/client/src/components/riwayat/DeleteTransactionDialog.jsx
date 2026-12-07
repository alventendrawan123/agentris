import { useEffect } from 'react'
import { formatRupiah } from '@/utils/formatRupiah'

function DeleteTransactionDialog({ transaction, onCancel, onConfirm }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  if (!transaction) return null

  const isIncome = transaction.tipe === 'pemasukan'
  const code = transaction.transaksiId || transaction.id
  const total = isIncome
    ? (transaction.items ?? []).reduce(
        (sum, item) => sum + item.jumlah * item.hargaSatuan,
        0,
      )
    : transaction.totalHarga

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-tx-title"
      className="fixed inset-0 z-[46] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel?.()
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <h2
          id="delete-tx-title"
          className="text-xl font-bold text-foreground"
        >
          {isIncome ? `Hapus nota ${code}?` : `Hapus pengeluaran ${code}?`}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Transaksi tanggal{' '}
          <strong className="text-foreground">{transaction.tanggal}</strong>{' '}
          senilai{' '}
          <strong className="text-foreground tabular-nums">
            {formatRupiah(total)}
          </strong>{' '}
          akan dihapus permanen. Saldo dan statistik dasbor akan otomatis
          diperbarui.
        </p>

        <div className="mt-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground">
          {isIncome ? (
            <ul className="space-y-1">
              {(transaction.items ?? []).map((item, idx) => (
                <li
                  key={item.id || idx}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    {item.jumlah}x {item.namaItem}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatRupiah(item.jumlah * item.hargaSatuan)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">
                {transaction.namaItem}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatRupiah(transaction.totalHarga)}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={() => onConfirm?.(transaction)}
            className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteTransactionDialog
