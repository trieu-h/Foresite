import { ArrowDownRight, ChevronDown, ChevronUp, HatGlasses } from 'lucide-react'
import { useId, useState } from 'react'
import { tierFor, type Cell } from '@/app'

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-8 items-center justify-between gap-3">
      <dt className="text-sm font-medium text-gray-800">{label}</dt>
      <dd className="text-sm font-medium text-green-800">{value}</dd>
    </div>
  )
}

const DUMMY_CELL: Cell = {
  row: 81,
  col: 92,
  lat: 50.98033060945218,
  lng: -114.13715616434375,
  soilLoss: 32.4,
  slope: 7.4,
  lsFactor: 0.82,
  kFactor: 0.0104,
  ndvi: 0.32,
  distToWater: 450,
  flowAccumulation: 128,
}

export function CellInspector({ className = '' }: { className?: string }) {
  const cell = DUMMY_CELL
  const [detailsOpen, setDetailsOpen] = useState(true)
  const detailsId = useId()
  const tier = tierFor(cell.soilLoss)

  return (
    <section
      aria-label="Cell Inspector"
      aria-live="polite"
      className={`rounded-2xl bg-white px-3 py-4 top-3 right-3 shadow-lg shadow-black/10 pointer-events-auto absolute top-0 right-0 max-h-[calc(100%-60px)] w-[248px] overflow-y-auto z-overlay ${className}`}
    >
      <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
        <HatGlasses className="size-[18px]" aria-hidden />
        Cell Inspector
      </h2>

      <p className="mt-3 text-base text-green-800">
        {cell.lat.toFixed(5)}, {cell.lng.toFixed(5)}
      </p>
      <p className="text-sm text-gray-600">Row {cell.row}</p>
      <p className="text-sm text-gray-600">Col {cell.col}</p>

      <hr className="my-3 border-0 border-t border-gray-100" />

      <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800">
        <ArrowDownRight className="size-[18px]" aria-hidden />
        Predicted Soil Loss
      </h3>

      <div
        className="mt-2 flex items-center justify-between gap-6 rounded-xl border-2 px-3 py-2"
        style={{ borderColor: tier.color }}
      >
        <div className="min-w-0">
          <p className="truncate text-[32px] leading-tight font-normal text-gray-800">
            {cell.soilLoss.toFixed(1)} t/ha
          </p>
          <p className="text-base text-gray-600">{tier.label}</p>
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
        className="mt-3 flex w-full items-center justify-between text-base font-medium text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      >
        Cell Details
        {detailsOpen ? (
          <ChevronUp className="text-green-800" aria-hidden size={20} />
        ) : (
          <ChevronDown className="text-green-800" aria-hidden size={20} />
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
    </section>
  )
}
