import { useState } from 'react'
import { Calendar } from 'lucide-react'
import Alert from '@/components/common/Alert'
import Balance from '@/components/common/Balance'
import DateRangeFilter from '@/components/common/DateRangeFilter'
import DropdownSelect from '@/components/common/DropdownSelect'
import PageHeader from '@/components/common/PageHeader'
import PageLayout from '@/components/layout/PageLayout'
import DeleteTransactionDialog from '@/components/riwayat/DeleteTransactionDialog'
import EditTransactionDrawer from '@/components/riwayat/EditTransactionDrawer'
import Transaksi from '@/components/riwayat/Transaksi'
import { useAlert } from '@/hooks/useAlert'
import { useRiwayat } from '@/hooks/useRiwayat'
import { PERIOD_OPTIONS } from '@/utils/periodFilter'

function Riwayat() {
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const [editingTx, setEditingTx] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const {
    period,
    setPeriod,
    typeFilter,
    setTypeFilter,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    balance,
    transactions,
    getEditableTransaction,
    updateIncomeNota,
    deleteIncomeNota,
    updateExpense,
    deleteExpense,
  } = useRiwayat()

  const handleOpenEdit = (row) => {
    const editable = getEditableTransaction(row)
    if (editable) {
      setEditingTx(editable)
    }
  }

  const handleSaveIncome = (transaksiId, payload) => {
    const result = updateIncomeNota(transaksiId, payload)
    if (!result.ok) {
      showError(result.error || 'Gagal menyimpan perubahan nota')
      return
    }
    setEditingTx(null)
    showSuccess(`Nota ${transaksiId} berhasil diperbarui`)
  }

  const handleSaveExpense = (id, payload) => {
    const result = updateExpense(id, payload)
    if (!result.ok) {
      showError(result.error || 'Gagal menyimpan perubahan pengeluaran')
      return
    }
    setEditingTx(null)
    showSuccess(`Pengeluaran ${id} berhasil diperbarui`)
  }

  const handleConfirmDelete = (tx) => {
    const isIncome = tx.tipe === 'pemasukan'
    const result = isIncome
      ? deleteIncomeNota(tx.transaksiId)
      : deleteExpense(tx.id)

    if (!result.ok) {
      showError(result.error || 'Gagal menghapus transaksi')
      return
    }

    setPendingDelete(null)
    setEditingTx(null)
    showSuccess(
      isIncome
        ? `Nota ${tx.transaksiId} berhasil dihapus`
        : `Pengeluaran ${tx.id} berhasil dihapus`,
    )
  }

  return (
    <PageLayout
      fullHeight
      overlay={
        <>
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

          {editingTx && (
            <EditTransactionDrawer
              key={`${editingTx.tipe}-${editingTx.transaksiId || editingTx.id}`}
              transaction={editingTx}
              onClose={() => setEditingTx(null)}
              onSaveIncome={handleSaveIncome}
              onSaveExpense={handleSaveExpense}
              onRequestDelete={(tx) => setPendingDelete(tx)}
            />
          )}

          {pendingDelete && (
            <DeleteTransactionDialog
              key={`del-${pendingDelete.transaksiId || pendingDelete.id}`}
              transaction={pendingDelete}
              onCancel={() => setPendingDelete(null)}
              onConfirm={handleConfirmDelete}
            />
          )}
        </>
      }
    >
      <PageHeader
        title="Riwayat"
        actions={
          <DropdownSelect
            value={period}
            onChange={setPeriod}
            options={PERIOD_OPTIONS}
            ariaLabel="Filter periode"
            icon={<Calendar className="h-4 w-4" />}
          />
        }
      >
        {period === 'custom' && (
          <DateRangeFilter
            idPrefix="riwayat"
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        )}
      </PageHeader>

      <div className="shrink-0">
        <Balance
          pemasukan={balance.pemasukan}
          pengeluaran={balance.pengeluaran}
          selisih={balance.selisih}
        />
      </div>

      <div className="flex-1 min-h-0">
        <Transaksi
          items={transactions}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onEdit={handleOpenEdit}
        />
      </div>
    </PageLayout>
  )
}

export default Riwayat
