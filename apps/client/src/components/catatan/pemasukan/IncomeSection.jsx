import { useState } from 'react'
import DateInput from '@/components/common/DateInput'
import Search from '@/components/common/Search'
import { useBasket } from '@/hooks/useBasket'
import { getTodayLocalDate } from '@/utils/date'
import { SAMPLE_MENUS } from '@/utils/dummyData'
import Basket from './Basket'
import MenuItems from './MenuItems'

function IncomeSection({ onSubmit, onInteract }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [transactionDate, setTransactionDate] = useState(getTodayLocalDate)
  const basket = useBasket(SAMPLE_MENUS)

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredMenus = normalizedQuery
    ? SAMPLE_MENUS.filter((item) =>
        item.name.toLowerCase().includes(normalizedQuery),
      )
    : SAMPLE_MENUS

  const handleIncrease = (id) => {
    onInteract?.()
    basket.increase(id)
  }

  const handleDecrease = (id) => {
    onInteract?.()
    basket.decrease(id)
  }

  const handleConfirmOrder = () => {
    if (basket.items.length === 0 || !transactionDate) {
      onSubmit?.({ ok: false })
      return
    }

    onSubmit?.({
      ok: true,
      data: {
        tanggal: transactionDate,
        items: basket.items,
      },
    })
    basket.reset()
  }

  return (
    <div className="grid flex-1 min-h-0 grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex min-h-0 flex-col lg:col-span-2">
        <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <DateInput
            id="transaction-date"
            value={transactionDate}
            onChange={setTransactionDate}
          />
          <Search value={searchQuery} onChange={setSearchQuery} />
        </div>

        <div className="flex-1 min-h-0">
          <MenuItems items={filteredMenus} onAdd={handleIncrease} />
        </div>
      </div>

      <div className="min-h-0 lg:col-span-1">
        <Basket
          items={basket.items}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
          onConfirm={handleConfirmOrder}
          onReset={basket.reset}
        />
      </div>
    </div>
  )
}

export default IncomeSection
