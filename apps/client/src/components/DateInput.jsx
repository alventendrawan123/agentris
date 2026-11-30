import { handleInputChange } from '../utils/handleInputChange'

function DateInput({
  id = 'transaction-date',
  label = 'Tanggal',
  value,
  onChange,
  layout = 'inline',
  className = '',
}) {
  const isStacked = layout === 'stacked'

  return (
    <div
      className={
        isStacked
          ? `flex flex-col gap-1.5 ${className}`
          : `flex items-center gap-2 ${className}`
      }
    >
      <label
        htmlFor={id}
        className={
          isStacked
            ? 'text-base font-semibold text-[#1F1A17]'
            : 'text-base font-medium text-[#5B524B]'
        }
      >
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={handleInputChange(onChange)}
        className="rounded-xl border border-[#E9E6E1] bg-white px-3.5 py-2.5 text-base text-[#1F1A17] focus:border-[#4A2A1A] focus:outline-none"
      />
    </div>
  )
}

export default DateInput
