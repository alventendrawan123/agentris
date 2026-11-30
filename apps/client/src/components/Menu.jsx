import { UtensilsCrossed } from 'lucide-react'
import { formatRupiah } from '../utils/formatRupiah'

function Menu({ name, price = 0, image, showImage, onAdd }) {
  const shouldShowImage = showImage ?? Boolean(image)

  return (
    <button
      type="button"
      onClick={() => onAdd?.()}
      className="group flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E9E6E1] bg-white p-4 text-left transition-all hover:border-[#4A2A1A]/40 hover:shadow-sm active:scale-[0.99] cursor-pointer select-none"
    >
      {shouldShowImage && (
        <div className="mb-3 aspect-4/3 w-full overflow-hidden rounded-xl bg-[#F3F2F0]">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#5B524B]/50">
              <UtensilsCrossed className="h-9 w-9" />
            </div>
          )}
        </div>
      )}

      <div>
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#1F1A17] sm:text-lg">
          {name}
        </h3>
        <p className="mt-1 text-base font-extrabold text-[#4A2A1A] sm:text-lg">
          {formatRupiah(price)}
        </p>
      </div>
    </button>
  )
}

export default Menu
