import { Search as SearchIcon, X } from 'lucide-react'
import { handleInputChange } from '../utils/handleInputChange'

function Search({ value = '', onChange, placeholder = 'Cari menu...' }) {
  return (
    <div className="relative w-full sm:w-72 md:w-80">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#5B524B]" />
      <input
        type="text"
        value={value}
        onChange={handleInputChange(onChange)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-xl border border-[#E9E6E1] bg-white py-2.5 pr-10 pl-11 text-base text-[#1F1A17] placeholder:text-[#5B524B]/70 focus:border-[#4A2A1A] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Hapus pencarian"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#5B524B] hover:bg-[#F3F2F0] hover:text-[#1F1A17] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export default Search
