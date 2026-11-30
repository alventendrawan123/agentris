function QuickChips({
  items = [],
  selectedValue = '',
  onSelect,
  label = 'Pilihan cepat',
}) {
  if (items.length === 0) return null

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium text-[#5B524B]">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const isSelected =
            selectedValue.trim().toLowerCase() === item.toLowerCase()

          return (
            <button
              key={item}
              type="button"
              onClick={() => onSelect?.(item)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#1F1A17] text-white'
                  : 'border border-[#E9E6E1] bg-[#F3F2F0] text-[#5B524B] hover:border-[#4A2A1A]/40 hover:text-[#1F1A17]'
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default QuickChips
