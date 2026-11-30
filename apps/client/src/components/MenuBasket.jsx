import { Minus, Plus } from 'lucide-react'
import { formatRupiah } from '../utils/formatRupiah'

function MenuBasket({ name, price = 0, quantity = 1, onDecrease, onIncrease }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold text-[#1F1A17]">{name}</p>
        <p className="mt-0.5 text-sm text-[#5B524B]">
          {formatRupiah(price * quantity)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onDecrease}
          aria-label={`Kurangi ${name}`}
          className="grid h-8 w-8 place-items-center rounded-full border border-[#E9E6E1] bg-white text-[#1F1A17] transition-colors hover:bg-[#E9E6E1] cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="min-w-5 text-center text-base font-bold text-[#1F1A17]">
          {quantity}
        </span>

        <button
          type="button"
          onClick={onIncrease}
          aria-label={`Tambah ${name}`}
          className="grid h-8 w-8 place-items-center rounded-full bg-[#E9E6E1] text-[#1F1A17] transition-colors hover:bg-[#1F1A17] hover:text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default MenuBasket
