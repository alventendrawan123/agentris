import { useMemo, useState } from 'react'
import {
  createMenuRecord,
  deleteMenuRecord,
  toggleMenuActiveRecord,
  updateMenuRecord,
  useMenusData,
} from '@/lib/mockStore'

export const MENU_STATUS_OPTIONS = [
  { label: 'Semua Status', value: 'semua' },
  { label: 'Aktif di Kasir', value: 'aktif' },
  { label: 'Nonaktif / Habis', value: 'nonaktif' },
]

export function useMenuManagement() {
  const menus = useMenusData()
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [statusFilter, setStatusFilter] = useState('semua')

  const categories = useMemo(
    () =>
      Array.from(
        new Set(menus.map((item) => item.kategori).filter(Boolean)),
      ),
    [menus],
  )

  const categoryTabs = useMemo(() => ['Semua', ...categories], [categories])

  const effectiveCategory = categoryTabs.includes(categoryFilter)
    ? categoryFilter
    : 'Semua'

  const summary = useMemo(() => {
    const total = menus.length
    const aktifCount = menus.filter((item) => item.aktif !== false).length
    const nonaktifCount = total - aktifCount
    return { total, aktifCount, nonaktifCount }
  }, [menus])

  const filteredMenus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return menus.filter((item) => {
      if (
        effectiveCategory !== 'Semua' &&
        item.kategori !== effectiveCategory
      ) {
        return false
      }
      if (statusFilter === 'aktif' && item.aktif === false) {
        return false
      }
      if (statusFilter === 'nonaktif' && item.aktif !== false) {
        return false
      }
      if (query) {
        const name = (item.name || '').toLowerCase()
        const id = (item.id || '').toLowerCase()
        const kategori = (item.kategori || '').toLowerCase()
        if (
          !name.includes(query) &&
          !id.includes(query) &&
          !kategori.includes(query)
        ) {
          return false
        }
      }
      return true
    })
  }, [menus, effectiveCategory, statusFilter, searchQuery])

  const hasActiveFilters =
    effectiveCategory !== 'Semua' ||
    statusFilter !== 'semua' ||
    searchQuery.trim().length > 0

  const resetFilters = () => {
    setCategoryFilter('Semua')
    setStatusFilter('semua')
    setSearchQuery('')
  }

  return {
    menus: filteredMenus,
    allCategories: categories,
    categoryTabs,
    summary,
    searchQuery,
    setSearchQuery,
    categoryFilter: effectiveCategory,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters,
    resetFilters,
    addMenu: createMenuRecord,
    updateMenu: updateMenuRecord,
    toggleMenuActive: toggleMenuActiveRecord,
    deleteMenu: deleteMenuRecord,
  }
}
