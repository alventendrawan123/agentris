import { ShoppingBag } from 'lucide-react'
import MenuBasket from './MenuBasket'
import { formatRupiah } from '../utils/formatRupiah'

function Basket({
  items = [],
  onIncrease,
  onDecrease,
  onConfirm,
  onReset,
}) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs">
      <div className="flex shrink-0 items-center justify-between border-b border-[#E9E6E1] pb-3.5">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#4A2A1A]" />
          <h2 className="text-xl font-bold text-[#1F1A17]">Pesanan</h2>
        </div>

        {totalItems > 0 && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-medium text-[#5B524B] hover:text-[#1F1A17] cursor-pointer"
          >
            Hapus semua
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="flex h-full min-h-40 items-center justify-center px-2 text-center">
            <p className="text-base text-[#5B524B]">
              Belum ada pesanan. Klik menu untuk menambahkan.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E9E6E1]">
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

      <div className="mt-auto shrink-0 space-y-2.5 border-t border-[#E9E6E1] pt-3.5 text-base">
        <div className="flex items-center justify-between text-[#5B524B]">
          <span>Total item</span>
          <span className="text-lg font-bold text-[#1F1A17]">{totalItems} item</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-[#1F1A17]">Harga total</span>
          <span className="text-xl font-extrabold text-[#4A2A1A]">
            {formatRupiah(totalPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={totalItems === 0}
          onClick={onConfirm}
          className="mt-2 w-full rounded-xl bg-[oklch(54.6%_0.245_262.881)] py-3 text-base font-semibold text-white transition-colors hover:bg-[oklch(48%_0.245_262.881)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          Konfirmasi Pesanan
        </button>
      </div>
    </aside>
  )
}

export default Basket
