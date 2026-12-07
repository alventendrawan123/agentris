import { useState } from 'react'
import { Plus } from 'lucide-react'
import Alert from '@/components/common/Alert'
import PageHeader from '@/components/common/PageHeader'
import PageLayout from '@/components/layout/PageLayout'
import DeleteMenuDialog from '@/components/menu/DeleteMenuDialog'
import MenuFormDrawer from '@/components/menu/MenuFormDrawer'
import MenuSummary from '@/components/menu/MenuSummary'
import MenuTable from '@/components/menu/MenuTable'
import { useAlert } from '@/hooks/useAlert'
import { useMenuManagement } from '@/hooks/useMenuManagement'

function MenuPage() {
  const { alert, showSuccess, showError, clearAlert } = useAlert()
  const [drawerState, setDrawerState] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const {
    menus,
    allCategories,
    categoryTabs,
    summary,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters,
    resetFilters,
    addMenu,
    updateMenu,
    toggleMenuActive,
    deleteMenu,
  } = useMenuManagement()

  const handleSaveMenu = (payload) => {
    const result = payload.id
      ? updateMenu(payload.id, payload)
      : addMenu(payload)

    if (!result.ok) {
      return result
    }

    setDrawerState(null)
    showSuccess(
      payload.id
        ? `Menu "${result.data.name}" berhasil diperbarui`
        : `Menu "${result.data.name}" berhasil ditambahkan`,
    )
    return result
  }

  const handleToggleActive = (menu) => {
    const result = toggleMenuActive(menu.id)
    if (!result.ok) {
      showError(result.error || 'Gagal memperbarui status menu')
      return
    }
    showSuccess(
      result.data.aktif
        ? `"${result.data.name}" sekarang aktif di kasir`
        : `"${result.data.name}" ditandai habis (nonaktif)`,
    )
  }

  const handleDeactivateInstead = (menu) => {
    const result = updateMenu(menu.id, { aktif: false })
    if (result.ok) {
      setPendingDelete(null)
      setDrawerState(null)
      showSuccess(`"${menu.name}" dinonaktifkan dari kasir`)
    }
  }

  const handleConfirmDelete = (menu) => {
    const result = deleteMenu(menu.id)
    if (!result.ok) {
      showError(result.error || 'Gagal menghapus menu')
      return
    }
    setPendingDelete(null)
    setDrawerState(null)
    showSuccess(`Menu "${menu.name}" dihapus permanen`)
  }

  return (
    <PageLayout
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

          {drawerState && (
            <MenuFormDrawer
              key={drawerState.menu?.id ?? 'new-menu'}
              menu={drawerState.menu}
              categories={allCategories}
              onClose={() => setDrawerState(null)}
              onSave={handleSaveMenu}
              onRequestDelete={(menu) => setPendingDelete(menu)}
            />
          )}

          {pendingDelete && (
            <DeleteMenuDialog
              key={pendingDelete.id}
              menu={pendingDelete}
              onCancel={() => setPendingDelete(null)}
              onDeactivateInstead={handleDeactivateInstead}
              onConfirm={handleConfirmDelete}
            />
          )}
        </>
      }
    >
      <PageHeader
        title="Kelola Menu"
        actions={
          <button
            type="button"
            onClick={() => setDrawerState({ menu: null })}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:text-base cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Menu</span>
          </button>
        }
      />

      <MenuSummary
        total={summary.total}
        aktifCount={summary.aktifCount}
        nonaktifCount={summary.nonaktifCount}
      />

      <MenuTable
        menus={menus}
        categoryTabs={categoryTabs}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        onToggleActive={handleToggleActive}
        onEdit={(menu) => setDrawerState({ menu })}
      />
    </PageLayout>
  )
}

export default MenuPage
