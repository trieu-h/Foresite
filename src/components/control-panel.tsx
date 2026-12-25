import { Check, ChevronDown, ChevronUp, CircleQuestionMark, Cloud, Map, Shovel } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

type MapLayer = 'forecast-event' | 'design-storm' | 'site-susceptibility'
type ScenarioMode = 'demo' | 'live' | 'custom'

const SOIL_TYPES = [
  'Auto-detect (site soil data)',
  'Option 2',
  'Option 3',
  'Option 4',
] as const

const LAYERS: { value: MapLayer; label: string }[] = [
  { value: 'forecast-event', label: 'Forecast Event' },
  { value: 'design-storm', label: 'Design Storm' },
  { value: 'site-susceptibility', label: 'Site Susceptibility' },
]

const MODES: { value: ScenarioMode; label: string }[] = [
  { value: 'demo', label: '25mm/hr' },
  { value: 'live', label: 'Live (forecast)' },
  { value: 'custom', label: 'Custom' },
]

export function ControlPanel() {
  const [layer, setLayer] = useState<MapLayer>('forecast-event')
  const [mode, setMode] = useState<ScenarioMode>('demo')
  const [constructionPhase, setConstructionPhase] = useState(1)
  const [forceAlert, setForceAlert] = useState(false)
  const [soilType, setSoilType] = useState<string>(SOIL_TYPES[0])
  const [soilOpen, setSoilOpen] = useState(true)
  const soilDropdownRef = useRef<HTMLDivElement>(null)
  const sliderId = useId()
  const soilListId = useId()
  const modeNoteId = useId()
  const layerRadioId = useId()
  const modeRadioId = useId()
  const percent = constructionPhase * 100
  const badgeWidth = 40

  useEffect(() => {
    if (!soilOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!soilDropdownRef.current?.contains(event.target as Node)) {
        setSoilOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSoilOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [soilOpen])

  return (
    <section
      aria-label="Prediction controls"
      className="top-3 left-3 rounded-2xl bg-white px-3 py-4 shadow-lg shadow-black/10 z-overlay pointer-events-auto absolute top-0 left-0 max-h-[calc(100%-82px)] w-[250px] overflow-y-auto"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-gray-800">
          <span className="text-gray-800">
            <Map className="size-[18px]" aria-hidden />
          </span>
          Map
        </h2>
        <Button type="button" variant="gray-button-2" aria-label="About Map">
          <CircleQuestionMark className="size-4" aria-hidden />
        </Button>
      </div>

      <RadioGroup
        value={layer}
        onValueChange={(value) => setLayer(value as MapLayer)}
        aria-label="Map"
        className="mt-1 gap-0"
      >
        {LAYERS.map((item) => (
          <div key={item.value} className="flex h-7 items-center justify-between gap-3">
            <label
              htmlFor={`${layerRadioId}-${item.value}`}
              className={`cursor-pointer text-[15px] ${layer === item.value ? 'text-green-800' : 'text-gray-900'
                }`}
            >
              {item.label}
            </label>
            <RadioGroupItem
              id={`${layerRadioId}-${item.value}`}
              value={item.value}
            />
          </div>
        ))}
      </RadioGroup>

      <hr className="my-2.5 border-0 border-t border-gray-100" />

      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-gray-800">
        <span className="text-gray-800">
          <Cloud className="size-[18px]" aria-hidden />
        </span>
        Scenario
      </h2>

      <div className="mt-1">
        <div className="flex h-7 items-center justify-between">
          <span className="text-[13px] text-gray-500">Mode</span>
          <Button type="button" variant="gray-button-2" aria-label="About Mode">
            <CircleQuestionMark className="size-4" aria-hidden />
          </Button>
        </div>
        <RadioGroup
          value={mode}
          onValueChange={(value) => setMode(value as ScenarioMode)}
          aria-label="Mode"
          aria-describedby={modeNoteId}
          className="gap-0"
        >
          {MODES.map((item) => (
            <div key={item.value} className="flex h-7 items-center justify-between gap-3">
              <label
                htmlFor={`${modeRadioId}-${item.value}`}
                className={`cursor-pointer text-[15px] ${mode === item.value ? 'text-green-800' : 'text-gray-900'
                  }`}
              >
                {item.label}
              </label>
              <RadioGroupItem
                id={`${modeRadioId}-${item.value}`}
                value={item.value}
              />
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="mt-1">
        <div className="flex h-7 items-center justify-between">
          <label htmlFor={sliderId} className="text-[13px] text-gray-500">
            Construction Phase
          </label>
          <Button type="button" variant="gray-button-2" aria-label="About Construction Phase">
            <CircleQuestionMark className="size-4" aria-hidden />
          </Button>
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
            onChange={(event) => setConstructionPhase(Number(event.target.value))}
            className="relative h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-10 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
          />
        </div>
      </div>

      <div className="mt-1">
        <label className="flex h-7 cursor-pointer items-center justify-between gap-3">
          <span className="text-[15px] text-gray-500">Force Alert Mode (demo)</span>
          <span className="relative flex size-4 shrink-0 items-center justify-center">
            <input
              type="checkbox"
              checked={forceAlert}
              onChange={(event) => setForceAlert(event.target.checked)}
              className="peer size-4 appearance-none rounded-[3px] border-2 border-gray-900 checked:border-green-800 checked:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            />
            <Check
              className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100"
              strokeWidth={3}
              aria-hidden
            />
          </span>
        </label>
      </div>

      <hr className="my-2.5 border-0 border-t border-gray-100" />

      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-gray-800">
        <span className="text-gray-800">
          <Shovel className="size-[18px]" aria-hidden />
        </span>
        Soil Erodibility (K Factor)
      </h2>

      <div className="mt-1">
        <div className="flex h-7 items-center justify-between mb-1">
          <span className="text-[13px] text-gray-500">Soil Type</span>
          <Button type="button" variant="gray-button-2" aria-label="About Soil Type">
            <CircleQuestionMark className="size-4" aria-hidden />
          </Button>
        </div>
        <div ref={soilDropdownRef} className="rounded-lg bg-gray-100 py-1">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={soilOpen}
            aria-controls={soilListId}
            onClick={() => setSoilOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-1.5 px-3.5 py-1.5 text-left text-[13px] font-medium text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700"
          >
            <span className="whitespace-nowrap">{soilType}</span>
            {soilOpen ? (
              <ChevronUp className="size-[18px] shrink-0 text-green-800" aria-hidden />
            ) : (
              <ChevronDown className="size-[18px] shrink-0 text-green-800" aria-hidden />
            )}
          </button>
          <div id={soilListId} role="listbox" aria-label="Soil Type" hidden={!soilOpen}>
            {SOIL_TYPES.map((option) =>
              option === soilType ? null : (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    setSoilType(option)
                    setSoilOpen(false)
                  }}
                  className="flex w-full items-center px-3.5 py-1.5 text-left text-[13px] font-medium text-gray-800 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700"
                >
                  {option}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      <hr className="my-2.5 border-0 border-t border-gray-100" />

      <Button
        type="button"
        className="h-[50px] w-full rounded-lg bg-green-800 text-[15px] font-semibold text-white hover:bg-green-700"
      >
        Run Prediction
      </Button>
    </section>
  )
}
