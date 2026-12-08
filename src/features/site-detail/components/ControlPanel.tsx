import { ChevronDown, ChevronUp, Cloud, Map, Shovel } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { SOIL_TYPES, type MapLayer, type ScenarioMode } from '@/features/site-detail/api/prediction'
import {
  CheckRow,
  Divider,
  FieldLabel,
  HelpHint,
  RadioRow,
  SectionHeading,
} from '@/features/site-detail/components/primitives'

const LAYERS: { value: MapLayer; label: string }[] = [
  { value: 'forecast-event', label: 'Forecast Event' },
  { value: 'design-storm', label: 'Design Storm' },
  { value: 'site-susceptibility', label: 'Site Susceptibility' },
]

/** Only Demo has a confirmed number; the other two have no service behind them. */
const MODES: { value: ScenarioMode; label: string; connected: boolean }[] = [
  { value: 'demo', label: '25mm/hr', connected: true },
  { value: 'live', label: 'Live (forecast)', connected: false },
  { value: 'custom', label: 'Custom', connected: false },
]

export interface ControlPanelProps {
  layer: MapLayer
  onLayerChange: (layer: MapLayer) => void
  mode: ScenarioMode
  onModeChange: (mode: ScenarioMode) => void
  constructionPhase: number
  onConstructionPhaseChange: (value: number) => void
  forceAlert: boolean
  onForceAlertChange: (value: boolean) => void
  soilType: string
  onSoilTypeChange: (value: string) => void
  onRun: () => void
  running: boolean
  className?: string
}

export function ControlPanel({
  layer,
  onLayerChange,
  mode,
  onModeChange,
  constructionPhase,
  onConstructionPhaseChange,
  forceAlert,
  onForceAlertChange,
  soilType,
  onSoilTypeChange,
  onRun,
  running,
  className = '',
}: ControlPanelProps) {
  // Figma captures the dropdown open, so that is the state the page starts in.
  const [soilOpen, setSoilOpen] = useState(true)
  const sliderId = useId()
  const soilListId = useId()
  const modeNoteId = useId()
  const percent = constructionPhase * 100
  const badgeWidth = 40

  return (
    <section
      aria-label="Prediction controls"
      className={`rounded-2xl bg-white px-3 py-4 shadow-lg shadow-black/10 ${className}`}
    >
      <SectionHeadingRow label="Map">
        <SectionHeading icon={<Map className="size-[18px]" aria-hidden />}>Map</SectionHeading>
      </SectionHeadingRow>

      <div role="radiogroup" aria-label="Map" className="mt-1">
        {LAYERS.map((item) => (
          <RadioRow
            key={item.value}
            name="map-layer"
            value={item.value}
            checked={layer === item.value}
            onChange={(value) => onLayerChange(value as MapLayer)}
          >
            {item.label}
          </RadioRow>
        ))}
      </div>

      <Divider />

      <SectionHeading icon={<Cloud className="size-[18px]" aria-hidden />}>Scenario</SectionHeading>

      <div className="mt-1">
        <FieldLabel hint="Mode">Mode</FieldLabel>
        <div role="radiogroup" aria-label="Mode" aria-describedby={modeNoteId}>
          {MODES.map((item) => (
            <RadioRow
              key={item.value}
              name="scenario-mode"
              value={item.value}
              checked={mode === item.value}
              disabled={!item.connected}
              onChange={(value) => onModeChange(value as ScenarioMode)}
            >
              {item.label}
            </RadioRow>
          ))}
        </div>
        <p id={modeNoteId} className="pt-0.5 pb-1 text-[12px] text-gray-400">
          Live and Custom are not connected yet.
        </p>
      </div>

      <div className="mt-1">
        <div className="flex h-7 items-center justify-between">
          <label htmlFor={sliderId} className="text-[13px] text-gray-500">
            Construction Phase
          </label>
          <HelpHint label="Construction Phase" />
        </div>
        <div className="relative flex h-6 items-center">
          <span className="absolute inset-x-0 h-[5px] rounded-full bg-gray-100" aria-hidden />
          <span
            className="absolute h-[5px] rounded-full bg-green-800"
            style={{ width: `${percent}%` }}
            aria-hidden
          />
          <span
            className="absolute flex h-5 items-center justify-center rounded-full bg-green-800 text-[11px] font-medium text-white"
            style={{
              width: badgeWidth,
              left: `calc(${percent}% - ${(percent / 100) * badgeWidth}px)`,
            }}
            aria-hidden
          >
            {constructionPhase.toFixed(2)}
          </span>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={constructionPhase}
            onChange={(event) => onConstructionPhaseChange(Number(event.target.value))}
            className="relative h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-10 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
          />
        </div>
      </div>

      <div className="mt-1">
        <CheckRow checked={forceAlert} onChange={onForceAlertChange}>
          Force Alert Mode (demo)
        </CheckRow>
      </div>

      <Divider />

      <SectionHeading icon={<Shovel className="size-[18px]" aria-hidden />}>
        Soil Erodibility (K Factor)
      </SectionHeading>

      <div className="mt-1">
        <FieldLabel hint="Soil Type">Soil Type</FieldLabel>
        <div role="radiogroup" aria-label="Soil Type" className="rounded-lg bg-gray-100 py-1">
          <div className="flex items-center">
            <label className="flex flex-1 cursor-pointer items-center px-3 py-1.5 text-[13px] text-gray-900">
              <input
                type="radio"
                name="soil-type"
                value={soilType}
                checked
                readOnly
                className="sr-only"
              />
              {soilType}
            </label>
            <button
              type="button"
              aria-expanded={soilOpen}
              aria-controls={soilListId}
              aria-label={soilOpen ? 'Collapse soil type options' : 'Expand soil type options'}
              onClick={() => setSoilOpen((open) => !open)}
              className="px-2 py-1.5 text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              {soilOpen ? (
                <ChevronUp className="size-4" aria-hidden />
              ) : (
                <ChevronDown className="size-4" aria-hidden />
              )}
            </button>
          </div>
          <div id={soilListId} hidden={!soilOpen}>
            {SOIL_TYPES.filter((option) => option !== soilType).map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center px-3 py-1.5 text-[13px] text-gray-900 has-focus-visible:outline-2 has-focus-visible:outline-offset-[-2px] has-focus-visible:outline-green-700"
              >
                <input
                  type="radio"
                  name="soil-type"
                  value={option}
                  checked={false}
                  onChange={() => onSoilTypeChange(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </div>
      </div>

      <Divider />

      <Button
        type="button"
        onClick={onRun}
        disabled={running}
        className="h-[50px] w-full rounded-lg bg-green-800 text-[15px] font-semibold text-white hover:bg-green-700"
      >
        {running ? 'Running Prediction...' : 'Run Prediction'}
      </Button>
    </section>
  )
}

function SectionHeadingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      {children}
      <HelpHint label={label} />
    </div>
  )
}
