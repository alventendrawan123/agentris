import { useMemo, useState } from 'react'
import DateInput from '@/components/common/DateInput'
import EmptyState from '@/components/common/EmptyState'
import Search from '@/components/common/Search'
import { useBasket } from '@/hooks/useBasket'
import { useMenus } from '@/hooks/useMenus'
import { cn } from '@/lib/utils'
import { DEFAULT_CHANNEL } from '@/utils/channels'
import { getTodayLocalDate } from '@/utils/date'
import Basket from './Basket'
import MenuItems from './MenuItems'

function IncomeSection({ onSubmit, onInteract }) {
  const { activeMenus, loading, error } = useMenus()

  const categories = useMemo(
    () => [
      'Semua',
      ...Array.from(
        new Set(activeMenus.map((item) => item.kategori).filter(Boolean)),
      ),
    ],
    [activeMenus],
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [transactionDate, setTransactionDate] = useState(getTodayLocalDate)
  const [buyer, setBuyer] = useState(DEFAULT_CHANNEL)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const basket = useBasket(activeMenus)

  const effectiveCategory = categories.includes(activeCategory)
    ? activeCategory
    : 'Semua'

  const filteredMenus = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return activeMenus.filter((item) => {
      if (
        effectiveCategory !== 'Semua' &&
        item.kategori !== effectiveCategory
      ) {
        return false
      }
      if (
        normalizedQuery &&
        !item.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false
      }
      return true
    })
  }, [activeMenus, effectiveCategory, searchQuery])

  const handleIncrease = (id) => {
    onInteract?.()
    basket.increase(id)
  }

  const handleDecrease = (id) => {
    onInteract?.()
    basket.decrease(id)
  }

  const handleConfirmOrder = async () => {
    if (basket.items.length === 0 || !transactionDate) {
      onSubmit?.({ ok: false })
      return
    }

    setIsSubmitting(true)
    const saved = await onSubmit?.({
      ok: true,
      data: {
        tanggal: transactionDate,
        namaPembeli: buyer,
        items: basket.items.map((item) => ({
          menuId: item.id,
          quantity: item.quantity,
        })),
      },
    })
    setIsSubmitting(false)

    if (saved) {
      basket.reset()
      setBuyer(DEFAULT_CHANNEL)
    }
  }

  return (
    <div className="grid flex-1 min-h-0 grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex min-h-0 flex-col lg:col-span-2">
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <DateInput
            id="transaction-date"
            value={transactionDate}
            onChange={setTransactionDate}
          />
          <Search value={searchQuery} onChange={setSearchQuery} />
        </div>

        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="mb-4 flex shrink-0 flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const isActive = effectiveCategory === category
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {category}
              </button>
            )
          })}
        </div>

        <div className="flex-1 min-h-0">
          {error || loading || filteredMenus.length === 0 ? (
            <EmptyState
              message={
                error ||
                (loading
                  ? 'Memuat daftar menu...'
                  : 'Belum ada menu aktif. Tambahkan lewat halaman Kelola Menu.')
              }
            />
          ) : (
            <MenuItems items={filteredMenus} onAdd={handleIncrease} />
          )}
        </div>
      </div>

      <div className="min-h-0 lg:col-span-1">
        <Basket
          items={basket.items}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
          buyer={buyer}
          onBuyerChange={setBuyer}
          isSubmitting={isSubmitting}
          onConfirm={handleConfirmOrder}
          onReset={basket.reset}
        />
      </div>
    </div>
  )
}

export default IncomeSection
