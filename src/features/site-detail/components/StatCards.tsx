import type { ReactNode } from 'react'
import { CircleCheck, TrendingDown, TrendingUp } from 'lucide-react'
import type { PredictionResult } from '@/features/site-detail/api/prediction'

const PENDING = '--'

function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-gray-100 px-2.5 py-2">
      <p className="text-[13px] text-gray-400">{label}</p>
      <div className="flex items-center justify-between gap-1.5">
        <p className="truncate text-[24px] leading-tight font-medium text-gray-900">{value}</p>
        <span className="shrink-0">{icon}</span>
      </div>
    </div>
  )
}

export function StatCards({ result }: { result: PredictionResult | null }) {
  return (
    <div className="flex gap-2">
      {/* Live Status has no field on PredictionResult yet, so it is Figma copy. */}
      <StatCard
        label="Live Status"
        value="Monitoring"
        icon={<CircleCheck className="size-[18px] fill-green-500 stroke-white" aria-hidden />}
      />
      <StatCard
        label="Scenario Rainfull"
        value={result ? `${result.rainfallMmHr.toFixed(1)}mm/hr` : PENDING}
        icon={<TrendingUp className="size-5 text-green-500" aria-hidden />}
      />
      <StatCard
        label="Mean Risk"
        value={result ? `${result.meanRisk.toFixed(2)} t/ha` : PENDING}
        icon={<TrendingDown className="size-5 text-red-500" aria-hidden />}
      />
      <StatCard
        label="High-risk Cells"
        value={
          result
            ? `${result.highRiskCells.toLocaleString('en-US')}/${result.totalCells.toLocaleString('en-US')}`
            : PENDING
        }
        icon={<CircleCheck className="size-[18px] fill-yellow-500 stroke-white" aria-hidden />}
      />
    </div>
  )
}
