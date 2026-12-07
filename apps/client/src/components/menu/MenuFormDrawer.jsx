import { useEffect, useState } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'
import FormField from '@/components/auth/FormField'
import TextInput from '@/components/auth/TextInput'
import { cn } from '@/lib/utils'

function MenuFormDrawer({
  menu = null,
  categories = [],
  onClose,
  onSave,
  onRequestDelete,
}) {
  const isEditing = Boolean(menu)

  const [name, setName] = useState(menu?.name ?? '')
  const [kategori, setKategori] = useState(
    menu?.kategori ?? categories[0] ?? 'Soto',
  )
  const [price, setPrice] = useState(
    menu?.price !== undefined ? String(menu.price) : '',
  )
  const [image, setImage] = useState(menu?.image ?? '')
  const [aktif, setAktif] = useState(menu ? menu.aktif !== false : true)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!name.trim()) {
      nextErrors.name = 'Nama menu wajib diisi.'
    } else if (name.trim().length > 100) {
      nextErrors.name = 'Nama menu maksimal 100 karakter.'
    }

    if (!kategori.trim()) {
      nextErrors.kategori = 'Kategori wajib diisi.'
    } else if (kategori.trim().length > 50) {
      nextErrors.kategori = 'Kategori maksimal 50 karakter.'
    }

    const parsedPrice = Number(price)
    if (price === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      nextErrors.price = 'Masukkan harga valid (minimal Rp0).'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const result = onSave?.({
      id: menu?.id,
      name: name.trim(),
      kategori: kategori.trim(),
      price: Math.round(parsedPrice),
      image: image.trim() || null,
      aktif,
    })

    if (result && !result.ok && result.error) {
      setErrors({ name: result.error })
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-drawer-title"
      className="fixed inset-0 z-[45] flex items-end justify-end bg-foreground/40 backdrop-blur-[2px] sm:items-stretch"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.()
        }
      }}
    >
      <div className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl border-t border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-2xl sm:border-t-0 sm:border-l sm:slide-in-from-right-4">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2
              id="menu-drawer-title"
              className="text-xl font-bold text-foreground"
            >
              {isEditing ? `Edit Menu (${menu.id})` : 'Tambah Menu Baru'}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {isEditing
                ? 'Perbarui detail harga, kategori, atau ketersediaan menu.'
                : 'Menu baru otomatis tersedia di kasir bila status aktif.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form menu"
            className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 min-h-0 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <FormField id="menu-name" label="Nama menu" error={errors.name}>
              <TextInput
                id="menu-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setErrors((prev) => ({ ...prev, name: undefined }))
                }}
                placeholder="Contoh: Soto Ayam"
                maxLength={100}
                aria-invalid={Boolean(errors.name)}
              />
            </FormField>

            <FormField
              id="menu-category"
              label="Kategori"
              error={errors.kategori}
              hint="Pilih kategori yang ada atau ketik kategori baru."
            >
              <TextInput
                id="menu-category"
                type="text"
                value={kategori}
                onChange={(event) => {
                  setKategori(event.target.value)
                  setErrors((prev) => ({ ...prev, kategori: undefined }))
                }}
                placeholder="Contoh: Soto, Penyetan, Minuman"
                maxLength={50}
                aria-invalid={Boolean(errors.kategori)}
              />

              {categories.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const isSelected =
                      kategori.trim().toLowerCase() === cat.toLowerCase()
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setKategori(cat)
                          setErrors((prev) => ({ ...prev, kategori: undefined }))
                        }}
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-foreground text-background'
                            : 'border border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                        )}
                      >
                        {cat}
                      </button>
                    )
                  })}
                </div>
              )}
            </FormField>

            <FormField id="menu-price" label="Harga satuan" error={errors.price}>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-medium text-muted-foreground">
                  Rp
                </span>
                <input
                  id="menu-price"
                  type="number"
                  min="0"
                  step="500"
                  inputMode="numeric"
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value)
                    setErrors((prev) => ({ ...prev, price: undefined }))
                  }}
                  placeholder="10000"
                  aria-invalid={Boolean(errors.price)}
                  className="w-full rounded-xl border border-border bg-card py-3 pr-4 pl-11 text-base text-foreground tabular-nums placeholder:text-muted-foreground/70 focus:border-foreground/50 focus:outline-none aria-invalid:border-destructive"
                />
              </div>
            </FormField>

            <FormField
              id="menu-image"
              label="URL foto menu"
              hint="Opsional — biarkan kosong jika tidak memakai gambar."
            >
              <TextInput
                id="menu-image"
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://..."
              />

              {image.trim() && (
                <div className="mt-2 aspect-4/3 w-full overflow-hidden rounded-xl border border-border bg-background">
                  <img
                    src={image.trim()}
                    alt={name || 'Pratinjau menu'}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              )}
            </FormField>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Tersedia di kasir
                </p>
                <p className="text-xs text-muted-foreground">
                  {aktif
                    ? 'Menu muncul di halaman Catat Pemasukan.'
                    : 'Menu disembunyikan sementara (ditandai Habis).'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={aktif}
                aria-label="Status ketersediaan menu"
                onClick={() => setAktif((prev) => !prev)}
                className={cn(
                  'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer',
                  aktif ? 'bg-emerald-600' : 'bg-secondary',
                )}
              >
                <span
                  className={cn(
                    'inline-block h-5 w-5 rounded-full bg-card shadow-xs transition-transform',
                    aktif ? 'translate-x-5.5' : 'translate-x-0.5',
                  )}
                />
              </button>
            </div>

            {isEditing && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-rose-800">
                      Zona Berbahaya
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-rose-700">
                      Jika menu hanya sedang habis atau tidak dijual sementara,
                      cukup matikan tombol <strong>Tersedia di kasir</strong> di
                      atas agar data katalog tetap tersimpan.
                    </p>
                    <button
                      type="button"
                      onClick={() => onRequestDelete?.(menu)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-card px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus Menu Permanen</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-border px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border bg-card px-5 py-3 text-base font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer"
            >
              {isEditing ? 'Simpan Perubahan' : 'Simpan Menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MenuFormDrawer
