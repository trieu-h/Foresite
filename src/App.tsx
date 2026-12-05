import { useEffect, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Compass, Plus, PanelRight, ArrowUpRight, Bookmark,
  Maximize, Minimize, ZoomIn, ZoomOut, SearchIcon, SlidersHorizontal, LayoutGrid
} from 'lucide-react'
import { Icon, type LatLngExpression, type Map as LeafletMap } from 'leaflet'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import markerIcon from '@/assets/marker.svg'
import 'leaflet/dist/leaflet.css'
import { Button } from '@/components/ui/button'
import { Slider } from "@/components/ui/slider"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { ButtonGroup } from "@/components/ui/button-group"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { FilterOptions } from "@/components/filter-options"

delete (Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl

Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: undefined,
  iconSize: [22, 28],
  iconAnchor: [11, 28],
  popupAnchor: [0, -28],
  shadowUrl: undefined,
  shadowRetinaUrl: undefined,
})

const markers: LatLngExpression[] = Array.from({ length: 12 }, () => [
  20 + (Math.random() - 0.5) * 40,
  (Math.random() - 0.5) * 60,
])

const sites = [
  { name: 'Site 1' },
  { name: 'Site 2' },
  { name: 'Site 3' },
  { name: 'Site 4' },
  { name: 'Site 5' },
  { name: 'Site 6' },
  { name: 'Site 7' },
  { name: 'Site 8' },
]

const sortByOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'forecasted', label: 'Recently Forecasted' },
  { value: 'updated', label: 'Recently Updated' },
  { value: 'viewed', label: 'Recently Viewed' },
  { value: 'nearest', label: 'Nearest to you' },
]

type MapReadyEvent = { target: LeafletMap }

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [zoom, setZoom] = useState(4)
  const [basemap, setBasemap] = useState('satellite')
  const [option, setOption] = useState<'sort' | 'filter' | null>(null)
  const [sortBy, setSortBy] = useState('newest')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [map, setMap] = useState<MapReadyEvent | null>(null)

  useEffect(() => {
    if (!map) return
    const observer = new ResizeObserver(() => map.target.invalidateSize())
    observer.observe(map.target.getContainer())
    return () => observer.disconnect()
  }, [map])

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

          <Button variant="green-solid">
            <Compass size={24} />
            Home
          </Button>
        </div>

        <div>
          <Button variant="green-ghost">
            <Plus size={24} />
            Create a site
          </Button>
        </div>
      </header>
      <main className="flex min-h-0 flex-1">
        <div className="flex-1 relative">
          <MapContainer
            center={[20, 0]}
            zoom={zoom}
            minZoom={2}
            zoomControl={false}
            attributionControl={false}
            className="h-full w-full"
            whenReady={((event: MapReadyEvent) => setMap(event)) as () => void}
          >
            {basemap === 'satellite' ? (
              <TileLayer
                key="satellite"
                attribution="Tiles &copy; Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            ) : (
              <TileLayer
                key="streets"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            )}
            {markers.map((position, index) => (
              <Marker key={index} position={position}>
                <Popup>Marker {index + 1}</Popup>
              </Marker>
            ))}
          </MapContainer>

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
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="dual-button"
                    aria-pressed={option === 'filter'}
                    onClick={() => setOption(option === 'filter' ? null : 'filter')}
                    className="rounded-l-[100px]"
                  >
                    <SlidersHorizontal size={20} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" sideOffset={8} className="w-fit min-w-[280px] rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                  <FilterOptions />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="dual-button"
                    aria-pressed={option === 'sort'}
                    onClick={() => setOption(option === 'sort' ? null : 'sort')}
                    className="rounded-r-[100px]"
                  >
                    <LayoutGrid size={20} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" sideOffset={8} className="w-fit rounded-[24px] border-0 p-3 shadow-xl z-overlay">
                  <p className="text-[16px] font-semibold tracking-tight text-gray-800">Sort Options</p>

                  <div className="mt-5 flex items-center gap-2">
                    {(['asc', 'desc'] as const).map((order) => (
                      <Button
                        key={order}
                        variant="pill"
                        aria-pressed={sortOrder === order}
                        onClick={() => setSortOrder(order)}
                        className="py-1.5"
                      >
                        {order === 'asc' ? 'A-Z' : 'Z-A'}
                      </Button>
                    ))}
                  </div>

                  <div className="-mx-3 my-4 h-px bg-gray-100" />

                  <div className="flex flex-col gap-1">
                    {sortByOptions.map((o) => (
                      <Button
                        key={o.value}
                        variant="pill"
                        aria-pressed={sortBy === o.value}
                        onClick={() => setSortBy(o.value)}
                        className="self-start"
                      >
                        {o.label}
                      </Button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </ButtonGroup>
          </div>

          <div className="absolute bottom-3 left-3 flex gap-2.5 z-overlay items-center bg-white p-4 rounded-3xl border">
            <RadioGroup value={basemap} onValueChange={setBasemap} className="w-[90px]">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="r1" className="text-green-800 font-medium">Satellite</Label>
                <RadioGroupItem value="satellite" id="r1" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="r2" className="text-green-800 font-medium">Streets</Label>
                <RadioGroupItem value="streets" id="r2" />
              </div>
            </RadioGroup>
          </div>

          <div className="absolute bottom-3 right-3 flex gap-2.5 z-overlay items-center">
            <div className="flex items-center gap-2 bg-white p-4 rounded-[100px]">
              <Button variant="ghost-icon" onClick={() => {
                setZoom(zoom - 1)
                map?.target.setZoom(zoom - 1)
              }}>
                <ZoomOut size={20} />
              </Button>

              <Slider
                className="w-32"
                value={[zoom]}
                min={2}
                max={18}
                step={1}
                onValueChange={([zoom]) => {
                  setZoom(zoom)
                  map?.target.setZoom(zoom)
                }}
              />

              <Button variant="ghost-icon" onClick={() => {
                setZoom(zoom + 1)
                map?.target.setZoom(zoom + 1)
              }}>
                <ZoomIn size={20} />
              </Button>
            </div>
            <Button variant="circular-icon" onClick={() => setMaximized((maximized) => !maximized)}>
              {maximized ? <Minimize size={20} /> : <Maximize size={20} />}
            </Button>
          </div>
        </div>

        {
          !maximized ?
            <aside
              className={`flex min-h-0 shrink-0 flex-col bg-white pt-3 pr-6 pl-6 ${collapsed ? 'w-[276px]' : 'w-[552px]'}`}
            >
              <div className="flex justify-between items-center">
                <p className="text-[20px] font-[600] text-gray-800">Site Catalogue</p>
                <Button
                  variant="circular-icon"
                  onClick={() => setCollapsed((collapsed) => !collapsed)}
                >
                  <PanelRight size={20} />
                </Button>
              </div>
              <div
                className={`mt-4 grid min-h-0 flex-1 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'} gap-x-6 gap-y-10 overflow-y-auto`}
              >
                {sites.map((site) => (
                  <div key={site.name}>
                    <div className="relative mb-2">
                      <div className="bg-green-100 rounded-[9.6px] h-[128px]" />
                      <ArrowUpRight className="absolute right-2 top-2" />
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <p className="font-[600] text-xl">{site.name}</p>
                        <p className="text-gray-700">50.989, -114.145</p>
                        <p className="text-gray-700">0.0mm/hr</p>
                      </div>

                      <Button variant="gray-icon">
                        <Bookmark size={24} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </aside> :
            null
        }
      </main >
    </div >
  )
}

export default App
