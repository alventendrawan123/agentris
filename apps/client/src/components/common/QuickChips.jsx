function QuickChips({
  items = [],
  selectedValue = '',
  onSelect,
  label = 'Pilihan cepat',
}) {
  if (items.length === 0) return null

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium text-muted-foreground">{label}</p>}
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
                  ? 'bg-foreground text-background'
                  : 'border border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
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
