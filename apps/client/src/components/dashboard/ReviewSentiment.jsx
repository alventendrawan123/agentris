import { ThumbsDown, ThumbsUp } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import Panel from '@/components/common/Panel'

function ReviewSentiment({ sentiment }) {
  const {
    total = 0,
    positif = 0,
    negatif = 0,
    positifPct = 0,
    negatifPct = 0,
    netralPct = 0,
  } = sentiment ?? {}

  return (
    <Panel
      as="aside"
      title="Sentimen Ulasan"
      action={
        <span className="text-sm text-muted-foreground">{total} ulasan</span>
      }
    >
      {total === 0 ? (
        <EmptyState message="Belum ada ulasan pada periode ini." />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            {positifPct > 0 && (
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${positifPct}%` }}
                title={`Positif: ${positifPct}%`}
              />
            )}
            {netralPct > 0 && (
              <div
                className="h-full bg-muted-foreground/30 transition-all duration-300"
                style={{ width: `${netralPct}%` }}
                title={`Netral: ${netralPct}%`}
              />
            )}
            {negatifPct > 0 && (
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{ width: `${negatifPct}%` }}
                title={`Negatif: ${negatifPct}%`}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-sm font-semibold">Positif</span>
                <ThumbsUp className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-foreground tabular-nums">
                {positifPct}%
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {positif} ulasan
              </p>
            </div>

            <div className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between text-rose-600">
                <span className="text-sm font-semibold">Negatif</span>
                <ThumbsDown className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-foreground tabular-nums">
                {negatifPct}%
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {negatif} ulasan
              </p>
            </div>
          </div>
        </div>
      )}
    </Panel>
  )
}

export default ReviewSentiment
