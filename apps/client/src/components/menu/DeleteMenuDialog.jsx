import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import TextInput from '@/components/auth/TextInput'

function DeleteMenuDialog({ menu, onCancel, onDeactivateInstead, onConfirm }) {
  const [confirmText, setConfirmText] = useState('')

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  if (!menu) return null

  const isMatched =
    confirmText.trim().toLowerCase() === menu.name.trim().toLowerCase()
  const isCurrentlyActive = menu.aktif !== false

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-menu-title"
      className="fixed inset-0 z-[46] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel?.()
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="delete-menu-title"
              className="text-xl font-bold text-foreground"
            >
              Hapus menu permanen?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Menu <strong className="text-foreground">{menu.name}</strong> (
              {menu.id}) akan dihapus dari katalog. Riwayat transaksi lama tetap
              aman, tetapi menu tidak bisa dikembalikan otomatis.
            </p>
          </div>
        </div>

        {isCurrentlyActive && (
          <div className="mt-4 rounded-xl border border-border bg-background p-3.5">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Lebih aman menonaktifkan menu agar tidak tampil di kasir tanpa
              menghapusnya.
            </p>
            <button
              type="button"
              onClick={() => onDeactivateInstead?.(menu)}
              className="mt-2.5 w-full rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
            >
              Nonaktifkan Saja (Tandai Habis)
            </button>
          </div>
        )}

        <div className="mt-4 space-y-2">
          <label
            htmlFor="confirm-delete-menu"
            className="block text-sm text-muted-foreground"
          >
            Ketik <strong className="text-foreground">{menu.name}</strong> untuk
            mengonfirmasi penghapusan permanen:
          </label>
          <TextInput
            id="confirm-delete-menu"
            type="text"
            value={confirmText}
            onChange={(event) => setConfirmText(event.target.value)}
            placeholder={menu.name}
            autoComplete="off"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={!isMatched}
            onClick={() => onConfirm?.(menu)}
            className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Hapus Permanen
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteMenuDialog
