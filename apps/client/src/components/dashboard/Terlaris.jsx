import Panel from '@/components/common/Panel'
import TerlarisList from './TerlarisList'

function Terlaris({ items = [], limit = 5 }) {
  return (
    <Panel as="aside" title={`Top ${limit} Terlaris`}>
      <TerlarisList items={items} limit={limit} />
    </Panel>
  )
}

export default Terlaris
