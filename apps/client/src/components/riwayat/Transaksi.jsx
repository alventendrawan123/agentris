import { Filter } from 'lucide-react'
import DropdownSelect from '@/components/common/DropdownSelect'
import Panel from '@/components/common/Panel'
import Search from '@/components/common/Search'
import { cn } from '@/lib/utils'
import { CHANNEL_FILTER_OPTIONS } from '@/utils/channels'
import TransaksiList from './TransaksiList'

const TYPE_FILTERS = [
  { label: 'Semua', value: 'semua' },
  { label: 'Pemasukan', value: 'pemasukan' },
  { label: 'Pengeluaran', value: 'pengeluaran' },
]

const VIEW_MODES = [
  { label: 'Per Nota', value: 'nota' },
  { label: 'Per Item', value: 'item' },
]

function Transaksi({
  items = [],
  loading = false,
  error = null,
  typeFilter = 'semua',
  onTypeFilterChange,
  buyerFilter = 'semua',
  onBuyerFilterChange,
  viewMode = 'nota',
  onViewModeChange,
  searchQuery = '',
  onSearchChange,
  onEdit,
}) {
  return (
    <Panel
      title="Riwayat Transaksi"
      action={
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Mode tampilan riwayat"
            className="inline-flex items-center gap-1 rounded-xl bg-secondary p-1"
          >
            {VIEW_MODES.map(({ label, value }) => {
              const isActive = viewMode === value
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onViewModeChange?.(value)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer',
                    isActive
                      ? 'bg-foreground text-background shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <DropdownSelect
            value={typeFilter}
            onChange={onTypeFilterChange}
            options={TYPE_FILTERS}
            ariaLabel="Filter jenis transaksi"
            icon={<Filter className="h-4 w-4" />}
            className="min-w-36"
          />
        </div>
      }
      contentClassName="flex flex-col overflow-hidden"
    >
      <div className="mb-3 flex shrink-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Search
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Cari menu, belanja, atau pembeli..."
          className="w-full sm:w-full md:w-96"
        />

        <div
          role="tablist"
          aria-label="Filter pembeli"
          className="flex flex-wrap items-center gap-2"
        >
          {CHANNEL_FILTER_OPTIONS.map(({ label, value }) => {
            const isActive = buyerFilter === value
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onBuyerFilterChange?.(value)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-1 pb-4 sm:px-2">
        <TransaksiList
          items={items}
          emptyMessage={
            error || (loading ? 'Memuat riwayat transaksi...' : undefined)
          }
          viewMode={viewMode}
          onEdit={onEdit}
        />
      </div>
    </Panel>
  )
}

export default Transaksi
