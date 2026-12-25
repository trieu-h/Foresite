import { useState } from 'react'
import {
  ArrowLeft, ArrowRight, ChartColumn, Bookmark, Compass, Plus,
  SearchIcon, SlidersHorizontal, LayoutGrid
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { ButtonGroup } from "@/components/ui/button-group"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { FilterOptions, type FilterOptionsState } from "@/components/filter-options"
import { SortOptions } from "@/components/sort-options"
import { SiteCatalogue } from "@/components/site-catalogue"
import { MapView } from "@/components/map-view"
import { ControlPanel } from "@/components/control-panel"
import { CellInspector } from '@/components/cell-inspector'
import { PredictionSummary } from '@/components/prediction-summary'

export type Site = {
  name: string
  lat: number
  lng: number
}

export type Cell = {
  row: number
  col: number
  lat: number
  lng: number
  soilLoss: number
  slope: number
  lsFactor: number
  kFactor: number
  ndvi: number
  distToWater: number
  flowAccumulation: number
}

export type PredictionResult = {
  rainfallMmHr: number
  meanRisk: number
  highRiskCells: number
  totalCells: number
  rows: number
  cols: number
  bounds: { west: number; south: number; east: number; north: number }
  cells: Cell[]
}

type RiskTier = 'negligible' | 'low' | 'moderate' | 'high' | 'severe'

interface RiskTierSpec {
  tier: RiskTier
  min: number
  range: string
  label: string
  color: string
  overlayAlpha: number
}

export const RISK_TIERS: readonly RiskTierSpec[] = [
  { tier: 'negligible', min: 0, range: '0-1 t/ha', label: 'Negligible', color: '#000000', overlayAlpha: 0.55 },
  { tier: 'low', min: 1, range: '1-5t/ha', label: 'Low', color: '#7519b2', overlayAlpha: 0.7 },
  { tier: 'moderate', min: 5, range: '5-15 t/ha', label: 'Moderate', color: '#b219b0', overlayAlpha: 0.78 },
  { tier: 'high', min: 15, range: '15-50 t/ha', label: 'High', color: '#df206c', overlayAlpha: 0.85 },
  { tier: 'severe', min: 50, range: '50+ t/ha', label: 'Severe', color: '#eb957b', overlayAlpha: 0.9 },
]

export const OVERLAY_FADE_T_HA = 1

export function tierFor(soilLoss: number): RiskTierSpec {
  let match = RISK_TIERS[0]
  for (const spec of RISK_TIERS) {
    if (soilLoss >= spec.min) match = spec
  }
  return match
}

const DUMMY_ROWS = 92
const DUMMY_COLS = 147
const DUMMY_SPAN_LAT = 0.0186
const DUMMY_SPAN_LNG = 0.0183

const sites: Site[] = Array.from({ length: 8 }, (_, index) => ({
  name: `Site ${index + 1}`,
  lat: 20 + (Math.random() - 0.5) * 40,
  lng: (Math.random() - 0.5) * 60,
}))

function createDummyResult(center: { lat: number; lng: number }): PredictionResult {
  const bounds = {
    west: center.lng - DUMMY_SPAN_LNG / 2,
    south: center.lat - DUMMY_SPAN_LAT / 2,
    east: center.lng + DUMMY_SPAN_LNG / 2,
    north: center.lat + DUMMY_SPAN_LAT / 2,
  }

  const cells: Cell[] = Array.from({ length: DUMMY_ROWS * DUMMY_COLS }, (_, index) => {
    const row = Math.floor(index / DUMMY_COLS)
    const col = index % DUMMY_COLS
    const x = (col - DUMMY_COLS / 2) / (DUMMY_COLS * 0.16)
    const y = (row - DUMMY_ROWS / 2) / (DUMMY_ROWS * 0.16)
    const soilLoss = 60 * Math.exp(-(x * x + y * y))

    return {
      row,
      col,
      lat: bounds.north - ((row + 0.5) / DUMMY_ROWS) * (bounds.north - bounds.south),
      lng: bounds.west + ((col + 0.5) / DUMMY_COLS) * (bounds.east - bounds.west),
      soilLoss,
      slope: 7.4,
      lsFactor: 0.82,
      kFactor: 0.0104,
      ndvi: 0.32,
      distToWater: 450,
      flowAccumulation: 128,
    }
  })

  return {
    rainfallMmHr: 25,
    meanRisk: 0.52,
    highRiskCells: 44,
    totalCells: DUMMY_ROWS * DUMMY_COLS,
    rows: DUMMY_ROWS,
    cols: DUMMY_COLS,
    bounds,
    cells,
  }
}

function App() {
  const [maximized, setMaximized] = useState(false)
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [option, setOption] = useState<'sort' | 'filter' | null>(null)
  const [sortBy, setSortBy] = useState('newest')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [filters, setFilters] = useState<FilterOptionsState>(() => {
    const now = new Date()
    return {
      saved: false,
      uploaded: false,
      dateEnabled: false,
      start: null,
      end: null,
      view: new Date(now.getFullYear(), now.getMonth(), 1),
      createdBy: 'everyone',
    }
  })
  const result = selectedSite ? createDummyResult(selectedSite) : null

  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <header className="flex h-[65px] w-full items-center bg-white px-4 border-b-[1px] border-gray-200 justify-between">
        <div className="flex gap-5 items-center">
          <div className="flex gap-0.5">
            <Button
              variant="gray-icon"
              aria-label="Go back"
            >
              <ArrowLeft size={24} />
            </Button>
            <Button
              variant="gray-icon"
              aria-label="Go forward"
            >
              <ArrowRight size={24} />
            </Button>
          </div>

          {selectedSite ? (
            <Button variant="green-solid" asChild>
              <div>
                <ChartColumn size={24} aria-hidden />
                <span>Site Details: {selectedSite.name}</span>
                <Button
                  variant="gray-icon"
                  size="noPadding"
                  aria-label={`Bookmark ${selectedSite.name}`}
                >
                  <Bookmark size={24} />
                </Button>
              </div>
            </Button>
          ) : (
            <Button variant="green-solid">
              <Compass size={24} />
              Home
            </Button>
          )}
        </div>

        <div>
          <Button variant="green-ghost">
            <Plus size={24} />
            Create a site
          </Button>
        </div>
      </header>
      <main className="flex min-h-1 flex-1">
        <div className="flex-1 relative">
          {selectedSite && result ?
            <>
              <ControlPanel />
              <PredictionSummary result={result} />
              <CellInspector />
            </> : null}

          <MapView
            maximized={maximized}
            focus={selectedSite}
            onToggleMaximize={() => setMaximized((maximized) => !maximized)}
            onSelectSite={site => setSelectedSite(site)}
            sites={sites}
            result={result}
          />

          {!selectedSite ?
            <div className="absolute z-overlay left-[50%] translate-x-[-50%] top-3 flex gap-3">
              <InputGroup className="bg-white h-[54px] w-[600px] rounded-[100px]">
                <InputGroupAddon className="text-green-800"><SearchIcon size={20} strokeWidth={2} /></InputGroupAddon>
                <InputGroupInput placeholder="Search for a site" />
                <InputGroupAddon align="inline-end">
                  <Button variant="circular-green">
                    <ArrowRight strokeWidth={2} size={20} />
                  </Button>
                </InputGroupAddon>
              </InputGroup>

              <ButtonGroup>
                <Popover
                  onOpenChange={(open) =>
                    setOption((prev) => (open ? 'filter' : prev === 'filter' ? null : prev))
                  }
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="dual-button"
                      aria-pressed={option === 'filter'}
                      className="rounded-l-[100px]"
                    >
                      <SlidersHorizontal size={20} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="center" sideOffset={8} className="w-fit min-w-[280px] rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                    <FilterOptions value={filters} onChange={setFilters} />
                  </PopoverContent>
                </Popover>

                <Popover
                  onOpenChange={(open) =>
                    setOption((prev) => (open ? 'sort' : prev === 'sort' ? null : prev))
                  }
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="dual-button"
                      aria-pressed={option === 'sort'}
                      className="rounded-r-[100px]"
                    >
                      <LayoutGrid size={20} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" sideOffset={8} className="w-fit rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                    <SortOptions
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSortByChange={setSortBy}
                      onSortOrderChange={setSortOrder}
                    />
                  </PopoverContent>
                </Popover>
              </ButtonGroup>
            </div>
            : null}

        </div>

        {!maximized && !selectedSite && <SiteCatalogue sites={sites} onSelectSite={site => setSelectedSite(site)} />}
      </main >
    </div >
  )
}

export default App
