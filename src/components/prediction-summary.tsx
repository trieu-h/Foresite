import type { ReactNode } from 'react'
import { CircleCheck, TrendingDown, TrendingUp } from 'lucide-react'
import { RISK_TIERS, type PredictionResult } from '@/app'

function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-gray-100 px-2.5 py-2">
      <p className="text-sm text-gray-400">{label}</p>
      <div className="flex items-center justify-between gap-1.5">
        <p className="truncate text-2xl leading-tight font-medium text-gray-800">{value}</p>
        <span className="shrink-0">{icon}</span>
      </div>
    </div>
  )
}

export function PredictionSummary({ result }: { result: PredictionResult }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-auto absolute top-3 right-[258px] left-[272px] max-w-[791px] rounded-2xl bg-white p-3 shadow-lg shadow-black/10 z-overlay"
    >
      <div className="flex gap-2">
        <StatCard
          label="Live Status"
          value="Monitoring"
          icon={<CircleCheck className="fill-green-500 stroke-white" aria-hidden size={24} />}
        />
        <StatCard
          label="Scenario Rainfull"
          value={`${result.rainfallMmHr.toFixed(1)}mm/hr`}
          icon={<TrendingUp className="text-green-500" aria-hidden size={24} />}
        />
        <StatCard
          label="Mean Risk"
          value={`${result.meanRisk.toFixed(2)} t/ha`}
          icon={<TrendingDown className="text-red-500" aria-hidden size={24} />}
        />
        <StatCard
          label="High-risk Cells"
          value={`${result.highRiskCells.toLocaleString('en-US')}/${result.totalCells.toLocaleString('en-US')}`}
          icon={<CircleCheck className="fill-yellow-500 stroke-white" aria-hidden size={24} />}
        />
      </div>

      <div className="mt-3">
        <ul aria-label="Risk legend" className="flex gap-2">
          {RISK_TIERS.map((tier) => (
            <li
              key={tier.tier}
              className="min-w-0 flex-1 rounded-[10px] border-1 border-b-4 border-black bg-white px-2 py-1"
              style={{ borderColor: tier.color }}
            >
              <p className="truncate text-sm text-gray-600">{tier.range}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-base font-medium text-gray-800">{tier.label}</p>
                <span
                  className="size-7 shrink-0 rounded-full"
                  style={{ backgroundColor: tier.color }}
                  aria-hidden
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
