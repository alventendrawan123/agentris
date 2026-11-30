import { Award } from 'lucide-react'
import TerlarisList from './TerlarisList'

function Terlaris({ items = [] }) {
  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#E9E6E1] bg-white p-5 shadow-xs">
      <div className="flex shrink-0 items-center gap-2 border-b border-[#E9E6E1] pb-3.5">
        <Award className="h-5 w-5 text-[#4A2A1A]" />
        <h2 className="text-xl font-bold text-[#1F1A17]">Top 10 Terlaris</h2>
      </div>

      <div className="mt-2 flex-1 min-h-0 overflow-y-auto pr-3 pb-2">
        <TerlarisList items={items} />
      </div>
    </aside>
  )
}

export default Terlaris
