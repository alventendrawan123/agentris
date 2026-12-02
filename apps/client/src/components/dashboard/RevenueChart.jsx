import EmptyState from '@/components/common/EmptyState'
import Panel from '@/components/common/Panel'
import RevenueAreaChart from './RevenueAreaChart'
import RevenueBarChart from './RevenueBarChart'

function RevenueChart({ data = [], chartType = 'bar' }) {
  return (
    <Panel title="Pemasukan & Pengeluaran">
      {data.length === 0 ? (
        <EmptyState
          message="Belum ada data transaksi pada periode ini."
          className="h-[280px]"
        />
      ) : chartType === 'area' ? (
        <RevenueAreaChart data={data} />
      ) : (
        <RevenueBarChart data={data} />
      )}
    </Panel>
  )
}

export default RevenueChart
