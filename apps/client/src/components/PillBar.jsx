import { NavLink } from 'react-router-dom'

const BASE_ITEM_CLASS =
  'rounded-full px-5 py-2.5 text-sm font-medium leading-tight transition-colors sm:text-base cursor-pointer'
const ACTIVE_ITEM_CLASS = 'bg-[#1F1A17] text-white'
const INACTIVE_ITEM_CLASS = 'text-[#5B524B] hover:text-[#1F1A17]'

function PillBar({
  items = [],
  activeValue,
  onChange,
  ariaLabel = 'Navigasi',
  className = '',
}) {
  const isRouteMode = items.some((item) => Boolean(item.to))

  if (isRouteMode) {
    return (
      <nav
        aria-label={ariaLabel}
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#E9E6E1] p-1.5 select-none ${className}`}
      >
        {items.map(({ label, to, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `${BASE_ITEM_CLASS} ${
                isActive ? ACTIVE_ITEM_CLASS : INACTIVE_ITEM_CLASS
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    )
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#E9E6E1] bg-white p-1.5 select-none ${className}`}
    >
      {items.map(({ label, value }) => {
        const isActive = activeValue === value
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(value)}
            className={`${BASE_ITEM_CLASS} ${
              isActive ? ACTIVE_ITEM_CLASS : INACTIVE_ITEM_CLASS
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export default PillBar
