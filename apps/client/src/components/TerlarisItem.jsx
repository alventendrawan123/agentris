function TerlarisItem({ rank, name, sold = 0, percentage = 0 }) {
  const safePercent = Math.min(100, Math.max(0, percentage))

  return (
    <li className="space-y-2 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#E9E6E1] text-sm font-bold text-[#1F1A17]">
            {rank}
          </span>
          <span className="truncate text-base font-semibold text-[#1F1A17]">
            {name}
          </span>
        </div>

        <span className="shrink-0 text-sm font-semibold text-[#4A2A1A]">
          {sold} terjual
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3F2F0]">
        <div
          className="h-full rounded-full bg-[#4A2A1A] transition-all duration-300"
          style={{ width: `${safePercent}%` }}
        />
      </div>
    </li>
  )
}

export default TerlarisItem
