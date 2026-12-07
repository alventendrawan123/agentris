import { ShoppingBag } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import EmptyState from '@/components/common/EmptyState'
import { CHANNEL_OPTIONS } from '@/utils/channels'
import { formatRupiah } from '@/utils/formatRupiah'
import MenuBasket from './MenuBasket'

function Basket({
  items = [],
  onIncrease,
  onDecrease,
  buyer,
  onBuyerChange,
  isSubmitting = false,
  onConfirm,
  onReset,
}) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="flex shrink-0 items-center justify-between border-b border-border pb-3.5">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-foreground" />
          <h2 className="text-xl font-bold text-foreground">Pesanan</h2>
        </div>

        {totalItems > 0 && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Hapus semua
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <EmptyState message="Belum ada pesanan. Klik menu untuk menambahkan." />
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <MenuBasket
                key={item.id}
                name={item.name}
                price={item.price}
                quantity={item.quantity}
                onDecrease={() => onDecrease?.(item.id)}
                onIncrease={() => onIncrease?.(item.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto shrink-0 space-y-2.5 border-t border-border pt-3.5 text-base">
        {onBuyerChange && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Pembeli</span>
            <DropdownSelect
              value={buyer}
              onChange={onBuyerChange}
              options={CHANNEL_OPTIONS}
              ariaLabel="Pilih pembeli"
              className="min-w-36"
            />
          </div>
        )}

        <div className="flex items-center justify-between text-muted-foreground">
          <span>Total item</span>
          <span className="text-lg font-bold text-foreground">{totalItems} item</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-foreground">Harga total</span>
          <span className="text-xl font-extrabold text-foreground">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={totalItems === 0 || isSubmitting}
          onClick={onConfirm}
          className="mt-2 w-full rounded-xl bg-primary py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          {isSubmitting ? 'Menyimpan...' : 'Konfirmasi Pesanan'}
        </button>
      </div>
    </aside>
  )
}

export default Basket
