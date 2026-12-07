import { useState } from 'react'
import IncomeSection from '@/components/catatan/pemasukan/IncomeSection'
import ExpenseForm from '@/components/catatan/pengeluaran/ExpenseForm'
import Alert from '@/components/common/Alert'
import PageHeader from '@/components/common/PageHeader'
import PillBar from '@/components/common/PillBar'
import PageLayout from '@/components/layout/PageLayout'
import { useAlert } from '@/hooks/useAlert'
import { addExpenseBatchRecord, addIncomeNotaRecord } from '@/lib/mockStore'

const CATATAN_TABS = [
  { label: 'Pemasukan', value: 'pemasukan' },
  { label: 'Pengeluaran', value: 'pengeluaran' },
]

function Catatan() {
  const [activeTab, setActiveTab] = useState('pemasukan')
  const { alert, showSuccess, showError, clearAlert } = useAlert()

  const handleTabChange = (nextTab) => {
    clearAlert()
    setActiveTab(nextTab)
  }

  const handleConfirmOrder = (result) => {
    if (!result.ok) {
      showError('Pesanan gagal')
      return
    }

    addIncomeNotaRecord(result.data)
    showSuccess('Pesanan berhasil disimpan')
  }

  const handleAddExpense = (result) => {
    if (!result.ok) {
      showError('Pengeluaran gagal')
      return
    }

    addExpenseBatchRecord(result.data)
    showSuccess('Pengeluaran berhasil disimpan')
  }

  return (
    <PageLayout
      fullHeight
      overlay={
        alert && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
            <Alert
              type={alert.type}
              message={alert.message}
              onClose={clearAlert}
              className="shadow-lg"
            />
          </div>
        )
      }
    >
      <PageHeader
        title="Catatan"
        actions={
          <PillBar
            items={CATATAN_TABS}
            activeValue={activeTab}
            onChange={handleTabChange}
            ariaLabel="Jenis catatan"
          />
        }
      />

      {activeTab === 'pemasukan' ? (
        <IncomeSection
          onSubmit={handleConfirmOrder}
          onInteract={clearAlert}
        />
      ) : (
        <div className="flex-1 min-h-0">
          <ExpenseForm onSubmit={handleAddExpense} />
        </div>
      )}
    </PageLayout>
  )
}

export default Catatan
