import { ArrowDownRight, ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useId, useState } from 'react'
import type { Cell } from '@/features/site-detail/api/prediction'
import { tierFor } from '@/features/site-detail/risk'

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-8 items-center justify-between gap-3">
      <dt className="text-[14px] font-medium text-gray-900">{label}</dt>
      <dd className="text-[14px] font-semibold text-green-800">{value}</dd>
    </div>
  )
}

export interface CellInspectorProps {
  cell: Cell | null
  running: boolean
  failed: boolean
  className?: string
}

export function CellInspector({ cell, running, failed, className = '' }: CellInspectorProps) {
  const [detailsOpen, setDetailsOpen] = useState(true)
  const detailsId = useId()
  const tier = cell ? tierFor(cell.soilLoss) : null

  // Copy for these states is not in the Figma; see the phase summary.
  const emptyMessage = running
    ? 'Running prediction...'
    : failed
      ? 'No cell data. The last prediction failed.'
      : 'No cell selected.'

  return (
    <section
      aria-label="Cell Inspector"
      aria-live="polite"
      aria-busy={running}
      className={`rounded-2xl bg-white px-3 py-4 shadow-lg shadow-black/10 ${className}`}
    >
      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
        <Search className="size-[18px]" aria-hidden />
        Cell Inspector
      </h2>

      {cell && tier ? (
        <>
          <p className="mt-3 text-[15px] font-semibold text-green-800">
            {cell.lat.toFixed(5)}, {cell.lng.toFixed(5)}
          </p>
          <p className="text-[14px] text-gray-500">Row {cell.row}</p>
          <p className="text-[14px] text-gray-500">Col {cell.col}</p>

          <hr className="my-3 border-0 border-t border-gray-100" />

          <h3 className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
            <ArrowDownRight className="size-[18px]" aria-hidden />
            Predicted Soil Loss
          </h3>

          <div
            className="mt-2 flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2"
            style={{ borderColor: tier.color }}
          >
            <div className="min-w-0">
              <p className="truncate text-[30px] leading-tight font-medium text-gray-900">
                {cell.soilLoss.toFixed(1)} t/ha
              </p>
              <p className="text-[15px] text-gray-500">{tier.label}</p>
            </div>
            <span
              className="size-8 shrink-0 rounded-full"
              style={{ backgroundColor: tier.color }}
              aria-hidden
            />
          </div>

          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            onClick={() => setDetailsOpen((open) => !open)}
            className="mt-3 flex w-full items-center justify-between text-[15px] font-semibold text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            Cell Details
            {detailsOpen ? (
              <ChevronUp className="size-[18px] text-green-800" aria-hidden />
            ) : (
              <ChevronDown className="size-[18px] text-green-800" aria-hidden />
            )}
          </button>

          <dl id={detailsId} hidden={!detailsOpen} className="mt-1">
            <DetailRow label="Slope" value={`${cell.slope.toFixed(1)}°`} />
            <DetailRow label="LS Factor" value={cell.lsFactor.toFixed(2)} />
            <DetailRow label="K Factor" value={cell.kFactor.toFixed(4)} />
            <DetailRow label="NDVI" value={cell.ndvi.toFixed(2)} />
            <DetailRow label="Dist to Water" value={`${cell.distToWater}m`} />
            <DetailRow label="Flow Accumulation" value={`${cell.flowAccumulation}cell`} />
          </dl>
        </>
      ) : (
        <p className="mt-3 text-[14px] text-gray-500">{emptyMessage}</p>
      )}
    </section>
  )
}
