import { useState } from 'react'
import Alert from '../components/Alert'
import Basket from '../components/Basket'
import DateInput from '../components/DateInput'
import ExpenseForm from '../components/ExpenseForm'
import MenuItems from '../components/MenuItems'
import Navigation from '../components/Navigation'
import PillBar from '../components/PillBar'
import Search from '../components/Search'
import { useAlert } from '../hooks/useAlert'
import { useBasket } from '../hooks/useBasket'
import { getTodayLocalDate } from '../utils/date'
import { SAMPLE_MENUS } from '../utils/dummyData'

const CATATAN_TABS = [
  { label: 'Pemasukan', value: 'pemasukan' },
  { label: 'Pengeluaran', value: 'pengeluaran' },
]

function Catatan() {
  const [activeTab, setActiveTab] = useState('pemasukan')
  const [searchQuery, setSearchQuery] = useState('')
  const [transactionDate, setTransactionDate] = useState(getTodayLocalDate)
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const basket = useBasket(SAMPLE_MENUS)

  const handleTabChange = (nextTab) => {
    clearAlert()
    setActiveTab(nextTab)
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredMenus = normalizedQuery
    ? SAMPLE_MENUS.filter((item) =>
        item.name.toLowerCase().includes(normalizedQuery),
      )
    : SAMPLE_MENUS

  const handleConfirmOrder = () => {
    if (basket.items.length === 0 || !transactionDate) {
      showError('Pesanan gagal')
      return
    }

    showSuccess('Pesanan berhasil')
    basket.reset()
  }

  const handleAddExpense = (result) => {
    if (!result.ok) {
      showError('Pengeluaran gagal')
      return
    }

    showSuccess('Pengeluaran berhasil')
  }

  return (
    <div className="flex min-h-screen flex-col lg:h-dvh lg:overflow-hidden">
      <Navigation />
      <main className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col px-4 pt-2 pb-6 sm:px-6 lg:px-8">
        <section className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#1F1A17] sm:text-3xl">
            Catatan
          </h1>

          <PillBar
            items={CATATAN_TABS}
            activeValue={activeTab}
            onChange={handleTabChange}
            ariaLabel="Jenis catatan"
          />
        </section>

        {activeTab === 'pemasukan' ? (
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
                <MenuItems
                  items={filteredMenus}
                  onAdd={(id) => {
                    clearAlert()
                    basket.increase(id)
                  }}
                />
              </div>
            </div>

            <div className="min-h-0 lg:col-span-1">
              <Basket
                items={basket.items}
                onIncrease={(id) => {
                  clearAlert()
                  basket.increase(id)
                }}
                onDecrease={(id) => {
                  clearAlert()
                  basket.decrease(id)
                }}
                onConfirm={handleConfirmOrder}
                onReset={basket.reset}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0">
            <ExpenseForm onSubmit={handleAddExpense} />
          </div>
        )}
      </main>

      {alert && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={clearAlert}
            className="shadow-lg"
          />
        </div>
      )}
    </div>
  )
}

export default Catatan
