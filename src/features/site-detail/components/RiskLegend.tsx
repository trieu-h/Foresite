import { RISK_TIERS } from '@/features/site-detail/risk'

export function RiskLegend() {
  return (
    <ul aria-label="Risk legend" className="flex gap-2">
      {RISK_TIERS.map((tier) => (
        <li
          key={tier.tier}
          className="min-w-0 flex-1 rounded-[10px] border-2 bg-white px-2 py-1"
          style={{ borderColor: tier.color, boxShadow: `0 3px 6px -2px ${tier.color}` }}
        >
          <p className="truncate text-[12px] text-gray-500">{tier.range}</p>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[15px] font-medium text-gray-900">{tier.label}</p>
            <span
              className="size-7 shrink-0 rounded-full"
              style={{ backgroundColor: tier.color }}
              aria-hidden
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
