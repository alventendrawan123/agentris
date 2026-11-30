import TerlarisItem from './TerlarisItem'

function TerlarisList({ items = [] }) {
  if (items.length === 0) {
    return (
      <div className="flex h-full min-h-40 items-center justify-center px-2 text-center">
        <p className="text-base text-[#5B524B]">
          Belum ada data penjualan pada periode ini.
        </p>
      </div>
    )
  }

  const topItems = items.slice(0, 10)
  const maxSold = Math.max(...topItems.map((item) => item.sold), 1)

  return (
    <ol className="divide-y divide-[#E9E6E1]/70">
      {topItems.map((item, index) => (
        <TerlarisItem
          key={item.name}
          rank={index + 1}
          name={item.name}
          sold={item.sold}
          percentage={Math.round((item.sold / maxSold) * 100)}
        />
      ))}
    </ol>
  )
}

export default TerlarisList
