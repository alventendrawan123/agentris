import { useEffect } from 'react'

function DeleteReviewDialog({ review, onCancel, onConfirm }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  if (!review) return null

  const displayName = review.namaPelanggan?.trim() || `Pengulas ${review.sumberLabel}`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-review-title"
      className="fixed inset-0 z-[45] flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel?.()
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <h2
          id="delete-review-title"
          className="text-xl font-bold text-foreground"
        >
          Hapus ulasan ini?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Ulasan dari <span className="font-semibold text-foreground">{displayName}</span>{' '}
          ({review.sumberLabel}) akan dihapus dan statistik sentimen akan diperbarui.
        </p>

        <blockquote className="mt-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground line-clamp-3">
          “{review.isiUlasan}”
        </blockquote>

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
            onClick={() => onConfirm?.(review.id)}
            className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteReviewDialog
