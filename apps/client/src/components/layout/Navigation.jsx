import { Link } from 'react-router-dom'
import PillBar from '@/components/common/PillBar'

const NAV_ITEMS = [
  { label: 'Dasbor', to: '/', end: true },
  { label: 'Catat', to: '/catat' },
  { label: 'Riwayat', to: '/riwayat' },
  { label: 'Ulasan', to: '/ulasan' },
]

function Navigation({ initials = 'AT' }) {
  return (
    <header className="w-full px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="flex items-center justify-between md:justify-start">
          <Link
            to="/"
            className="font-brand text-2xl font-extrabold tracking-tight text-foreground select-none"
          >
            AGENTRIS
          </Link>

          <span
            aria-label="Profil Pak Tommy"
            title="Pak Tommy"
            className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-sm font-semibold text-background select-none md:hidden"
          >
            {initials}
          </span>
        </div>

        <div className="flex justify-center">
          <PillBar items={NAV_ITEMS} ariaLabel="Navigasi utama" />
        </div>

        <div className="hidden justify-end md:flex">
          <span
            aria-label="Profil Pak Tommy"
            title="Pak Tommy"
            className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-sm font-semibold text-background select-none"
          >
            {initials}
          </span>
        </div>
      </div>
    </header>
  )
}

export default Navigation
