import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cellAt,
  runPrediction,
  SOIL_TYPES,
  type MapLayer,
  type PredictionRequest,
  type PredictionResult,
  type ScenarioMode,
} from '@/features/site-detail/api/prediction'
import { CellInspector } from '@/features/site-detail/components/CellInspector'
import { ControlPanel } from '@/features/site-detail/components/ControlPanel'
import { BasemapCard, ZoomCard, type Basemap } from '@/features/site-detail/components/MapControls'
import { RiskLegend } from '@/features/site-detail/components/RiskLegend'
import { SiteDetailHeader } from '@/features/site-detail/components/SiteDetailHeader'
import { StatCards } from '@/features/site-detail/components/StatCards'
import { SiteMap } from '@/features/site-detail/map/SiteMap'

export interface SiteDetailPageProps {
  siteId: string
  siteName: string
  center: { lat: number; lng: number }
}

/** The cell the reference opens on, until the user clicks the map. */
const DEFAULT_CELL = { row: 81, col: 92 }

/** Fills the middle of the view with the 2 km grid, like the reference. */
const INITIAL_ZOOM = 15

export default function SiteDetailPage({ siteId, siteName, center }: SiteDetailPageProps) {
  const [layer, setLayer] = useState<MapLayer>('forecast-event')
  const [mode, setMode] = useState<ScenarioMode>('demo')
  const [constructionPhase, setConstructionPhase] = useState(1)
  const [soilType, setSoilType] = useState<string>(SOIL_TYPES[0])
  const [forceAlert, setForceAlert] = useState(false)
  const [basemap, setBasemap] = useState<Basemap>('streets')
  const [zoom, setZoom] = useState(INITIAL_ZOOM)

  const [result, setResult] = useState<PredictionResult | null>(null)
  // Hold the grid position, not the cell, so a new result keeps the selection.
  const [selection, setSelection] = useState(DEFAULT_CELL)
  const selectedCell = result ? (cellAt(result, selection.row, selection.col) ?? null) : null
  // The page opens straight into its loading state, so the mount effect below
  // has no state to set synchronously.
  const [running, setRunning] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Only the newest run may write state; StrictMode double-mounts in dev.
  const runIdRef = useRef(0)

  const run = useCallback(
    async (overrides?: Partial<PredictionRequest>, onMount = false) => {
    const runId = ++runIdRef.current
    if (!onMount) {
      setRunning(true)
      setError(null)
    }
    try {
      const next = await runPrediction({
        siteId,
        layer,
        mode,
        constructionPhase,
        soilType,
        forceAlert,
        ...overrides,
      })
      if (runId !== runIdRef.current) return
      setResult(next)
    } catch {
      if (runId !== runIdRef.current) return
      setError('Prediction failed. Try again.')
    } finally {
      if (runId === runIdRef.current) setRunning(false)
    }
    },
    [siteId, layer, mode, constructionPhase, soilType, forceAlert],
  )

  // The Map radios pick what is shown rather than feeding a scenario, so they
  // re-run straight away. Scenario inputs wait for the Run Prediction button.
  const handleLayerChange = (next: MapLayer) => {
    setLayer(next)
    void run({ layer: next })
  }

  // Populate the page on open; every later run comes from the button.
  useEffect(() => {
    // The onMount flag keeps this off the synchronous setState path the rule guards.
    // oxlint-disable-next-line react/set-state-in-effect
    void run(undefined, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white">
      <SiteDetailHeader siteName={siteName} />

      <main className="relative min-h-0 flex-1">
        <SiteMap
          className="absolute inset-0"
          center={center}
          result={result}
          selectedCell={selectedCell}
          onCellSelect={setSelection}
          basemap={basemap}
          zoom={zoom}
          onZoomChange={setZoom}
        />

        {/*
          bottom-7 keeps the floating cards clear of MapLibre's attribution.
          Children are absolutely placed but written in reading order, so tab
          order runs controls -> stats -> inspector -> map controls.
        */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 bottom-7">
          <ControlPanel
            className="pointer-events-auto absolute top-0 left-0 max-h-[calc(100%-82px)] w-[248px] overflow-y-auto"
            layer={layer}
            onLayerChange={handleLayerChange}
            mode={mode}
            onModeChange={setMode}
            constructionPhase={constructionPhase}
            onConstructionPhaseChange={setConstructionPhase}
            forceAlert={forceAlert}
            onForceAlertChange={setForceAlert}
            soilType={soilType}
            onSoilTypeChange={setSoilType}
            onRun={() => void run()}
            running={running}
          />

          <div
            aria-live="polite"
            aria-busy={running}
            className="pointer-events-auto absolute top-0 right-[258px] left-[258px] max-w-[791px] rounded-2xl bg-white p-3 shadow-lg shadow-black/10"
          >
            <StatCards result={result} />
            <div className="mt-3">
              <RiskLegend />
            </div>
            {error ? (
              <p role="alert" className="mt-2 text-[13px] text-red-600">
                {error}
              </p>
            ) : null}
          </div>

          <CellInspector
            className="pointer-events-auto absolute top-0 right-0 max-h-[calc(100%-60px)] w-[248px] overflow-y-auto"
            cell={selectedCell}
            running={running}
            failed={error !== null}
          />

          <BasemapCard
            className="pointer-events-auto absolute bottom-0 left-0"
            basemap={basemap}
            onBasemapChange={setBasemap}
          />

          <ZoomCard
            className="pointer-events-auto absolute right-0 bottom-0 w-[248px]"
            zoom={zoom}
            onZoomChange={setZoom}
          />
        </div>
      </main>
    </div>
  )
}
