import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import FormField from '@/components/auth/FormField'
import TextInput from '@/components/auth/TextInput'
import DateInput from '@/components/common/DateInput'
import DropdownSelect from '@/components/common/DropdownSelect'
import { useMenusData } from '@/lib/mockStore'
import { cn } from '@/lib/utils'
import { formatRupiah } from '@/utils/formatRupiah'

const BUYER_CHIPS = ['Umum', 'GoFood', 'ShopeeFood', 'Bungkus']

function EditTransactionDrawer({
  transaction,
  onClose,
  onSaveIncome,
  onSaveExpense,
  onRequestDelete,
}) {
  const allMenus = useMenusData()
  const activeMenus = useMemo(
    () => allMenus.filter((item) => item.aktif !== false),
    [allMenus],
  )
  const menuOptions = useMemo(
    () =>
      activeMenus.map((menu) => ({
        value: menu.id,
        label: `${menu.name} (${formatRupiah(menu.price)})`,
      })),
    [activeMenus],
  )

  const isIncome = transaction?.tipe === 'pemasukan'

  const [tanggal, setTanggal] = useState(transaction?.tanggal ?? '')
  const [namaPembeli, setNamaPembeli] = useState(
    transaction?.namaPembeli ?? 'Umum',
  )
  const [notaItems, setNotaItems] = useState(() =>
    isIncome
      ? (transaction?.items ?? []).map((item) => ({ ...item }))
      : [],
  )
  const [selectedMenuId, setSelectedMenuId] = useState(
    () => activeMenus[0]?.id ?? '',
  )

  const [namaItem, setNamaItem] = useState(transaction?.namaItem ?? '')
  const [nominal, setNominal] = useState(
    !isIncome && transaction?.totalHarga !== undefined
      ? String(transaction.totalHarga)
      : '',
  )
  const [keterangan, setKeterangan] = useState(transaction?.keterangan ?? '')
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

  if (!transaction) return null

  const totalNota = notaItems.reduce(
    (sum, item) => sum + item.jumlah * item.hargaSatuan,
    0,
  )
  const totalNotaQty = notaItems.reduce((sum, item) => sum + item.jumlah, 0)

  const handleUpdateQty = (index, delta) => {
    setNotaItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        const nextQty = Math.max(1, item.jumlah + delta)
        return { ...item, jumlah: nextQty }
      }),
    )
  }

  const handleRemoveNotaItem = (index) => {
    if (notaItems.length <= 1) return
    setNotaItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleAddMenuToNota = () => {
    const menu = activeMenus.find((m) => m.id === selectedMenuId)
    if (!menu) return

    setNotaItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.namaItem.trim().toLowerCase() === menu.name.trim().toLowerCase(),
      )
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, jumlah: item.jumlah + 1 }
            : item,
        )
      }
      return [
        ...prev,
        {
          id: `new-${Date.now()}`,
          namaItem: menu.name,
          jumlah: 1,
          hargaSatuan: menu.price,
        },
      ]
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!tanggal) {
      nextErrors.tanggal = 'Tanggal transaksi wajib diisi.'
    }

    if (isIncome) {
      if (notaItems.length === 0) {
        nextErrors.items = 'Nota harus memiliki minimal 1 item.'
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors)
        return
      }

      onSaveIncome?.(transaction.transaksiId, {
        tanggal,
        namaPembeli: namaPembeli.trim() || 'Umum',
        items: notaItems,
      })
      return
    }

    if (!namaItem.trim()) {
      nextErrors.namaItem = 'Nama item pengeluaran wajib diisi.'
    }
    const parsedNominal = Number(nominal)
    if (!nominal || !Number.isFinite(parsedNominal) || parsedNominal < 1) {
      nextErrors.nominal = 'Nominal pengeluaran minimal Rp1.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSaveExpense?.(transaction.id, {
      tanggal,
      namaItem: namaItem.trim(),
      totalHarga: Math.round(parsedNominal),
      keterangan: keterangan.trim(),
    })
  }

  const code = transaction.transaksiId || transaction.id

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tx-title"
      className="fixed inset-0 z-[45] flex items-end justify-end bg-foreground/40 backdrop-blur-[2px] sm:items-stretch"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.()
        }
      }}
    >
      <div className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl border-t border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200 sm:h-full sm:max-h-none sm:max-w-lg sm:rounded-none sm:rounded-l-2xl sm:border-t-0 sm:border-l sm:slide-in-from-right-4">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                id="edit-tx-title"
                className="truncate text-xl font-bold text-foreground"
              >
                {isIncome ? `Edit Nota ${code}` : `Edit Pengeluaran ${code}`}
              </h2>
              <span
                className={cn(
                  'inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  isIncome
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700',
                )}
              >
                {isIncome ? 'Masuk' : 'Keluar'}
              </span>
            </div>
            {transaction.jam && (
              <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
                Dicatat pukul {transaction.jam} WIB
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form edit transaksi"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 min-h-0 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div>
              <DateInput
                id="edit-tx-date"
                label="Tanggal transaksi"
                layout="stacked"
                value={tanggal}
                onChange={(value) => {
                  setTanggal(value)
                  setErrors((prev) => ({ ...prev, tanggal: undefined }))
                }}
              />
              {errors.tanggal && (
                <p className="mt-1 text-sm text-destructive">{errors.tanggal}</p>
              )}
            </div>

            {isIncome ? (
              <>
                <FormField
                  id="edit-tx-buyer"
                  label="Nama pembeli / kanal"
                  hint="Opsional — default Umum."
                >
                  <TextInput
                    id="edit-tx-buyer"
                    type="text"
                    value={namaPembeli}
                    onChange={(event) => setNamaPembeli(event.target.value)}
                    placeholder="Umum, GoFood, ShopeeFood..."
                    maxLength={100}
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {BUYER_CHIPS.map((chip) => {
                      const isSelected =
                        namaPembeli.trim().toLowerCase() === chip.toLowerCase()
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setNamaPembeli(chip)}
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                            isSelected
                              ? 'bg-foreground text-background'
                              : 'border border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                          )}
                        >
                          {chip}
                        </button>
                      )
                    })}
                  </div>
                </FormField>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">
                      Rincian Item Nota ({totalNotaQty} porsi)
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Harga satuan historis dipertahankan
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {notaItems.map((item, index) => {
                      const isHighlighted =
                        transaction.highlightItemId &&
                        item.id === transaction.highlightItemId
                      return (
                        <div
                          key={item.id || `${item.namaItem}-${index}`}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-xl border p-3.5',
                            isHighlighted
                              ? 'border-foreground/35 bg-secondary/50'
                              : 'border-border bg-background/50',
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-foreground">
                              {item.namaItem}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                              @ {formatRupiah(item.hargaSatuan)} · Subtotal{' '}
                              <span className="font-semibold text-foreground">
                                {formatRupiah(item.jumlah * item.hargaSatuan)}
                              </span>
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(index, -1)}
                              disabled={item.jumlah <= 1}
                              aria-label={`Kurangi ${item.namaItem}`}
                              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>

                            <span className="min-w-6 text-center text-sm font-bold text-foreground tabular-nums">
                              {item.jumlah}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleUpdateQty(index, 1)}
                              aria-label={`Tambah ${item.namaItem}`}
                              className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveNotaItem(index)}
                              disabled={notaItems.length <= 1}
                              aria-label={`Hapus ${item.namaItem} dari nota`}
                              title={
                                notaItems.length <= 1
                                  ? 'Minimal 1 item per nota — gunakan Hapus Nota untuk menghapus seluruh nota'
                                  : 'Hapus item'
                              }
                              className="ml-1 grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {menuOptions.length > 0 && (
                    <div className="rounded-xl border border-dashed border-border bg-background/40 p-3">
                      <p className="mb-2 text-xs font-semibold text-muted-foreground">
                        Tambah menu ke nota ini
                      </p>
                      <div className="flex items-center gap-2">
                        <DropdownSelect
                          value={selectedMenuId}
                          onChange={setSelectedMenuId}
                          options={menuOptions}
                          ariaLabel="Pilih menu tambahan"
                          align="start"
                          className="min-w-0 flex-1"
                        />
                        <button
                          type="button"
                          onClick={handleAddMenuToNota}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-secondary px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Tambah</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between rounded-xl bg-background px-4 py-3">
                    <span className="text-sm font-semibold text-muted-foreground">
                      Total Nota Baru
                    </span>
                    <span className="text-xl font-extrabold text-emerald-700 tabular-nums">
                      {formatRupiah(totalNota)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <FormField
                  id="edit-expense-item"
                  label="Nama item belanja / biaya"
                  error={errors.namaItem}
                >
                  <TextInput
                    id="edit-expense-item"
                    type="text"
                    value={namaItem}
                    onChange={(event) => {
                      setNamaItem(event.target.value)
                      setErrors((prev) => ({ ...prev, namaItem: undefined }))
                    }}
                    placeholder="Contoh: Ayam 2 kilo"
                    maxLength={150}
                    aria-invalid={Boolean(errors.namaItem)}
                  />
                </FormField>

                <FormField
                  id="edit-expense-price"
                  label="Nominal pengeluaran"
                  error={errors.nominal}
                >
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-medium text-muted-foreground">
                      Rp
                    </span>
                    <input
                      id="edit-expense-price"
                      type="number"
                      min="1"
                      step="100"
                      inputMode="numeric"
                      value={nominal}
                      onChange={(event) => {
                        setNominal(event.target.value)
                        setErrors((prev) => ({ ...prev, nominal: undefined }))
                      }}
                      placeholder="50000"
                      aria-invalid={Boolean(errors.nominal)}
                      className="w-full rounded-xl border border-border bg-card py-3 pr-4 pl-11 text-base text-foreground tabular-nums placeholder:text-muted-foreground/70 focus:border-foreground/50 focus:outline-none aria-invalid:border-destructive"
                    />
                  </div>
                </FormField>

                <FormField
                  id="edit-expense-note"
                  label="Keterangan"
                  hint="Opsional — mis. Belanja pasar pagi."
                >
                  <textarea
                    id="edit-expense-note"
                    rows={3}
                    value={keterangan}
                    onChange={(event) => setKeterangan(event.target.value)}
                    placeholder="Catatan tambahan pengeluaran..."
                    className="w-full resize-none rounded-xl border border-border bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground/50 focus:outline-none"
                  />
                </FormField>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4">
            <button
              type="button"
              onClick={() => onRequestDelete?.(transaction)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{isIncome ? 'Hapus Nota' : 'Hapus'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:text-base cursor-pointer"
              >
                Batal
              </button>

              <button
                type="submit"
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:text-base cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditTransactionDrawer
