import { useEffect, useRef, useState } from 'react'
import {
  Icon,
  imageOverlay,
  latLngBounds,
  type ImageOverlay,
  type Map as LeafletMap,
} from 'leaflet'
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Maximize, Minimize, ZoomIn, ZoomOut } from 'lucide-react'
import markerIcon from '@/assets/marker.svg'
import 'leaflet/dist/leaflet.css'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { ClusteredMarkers } from '@/components/clustered-markers'
import { OVERLAY_FADE_T_HA, tierFor, type PredictionResult, type Site } from '@/app'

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

const SITE_ZOOM = 14

function rgbOf(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function paintOverlay(canvas: HTMLCanvasElement, result: PredictionResult): void {
  canvas.width = result.cols
  canvas.height = result.rows
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const image = ctx.createImageData(result.cols, result.rows)
  for (let i = 0; i < result.cells.length; i++) {
    const { soilLoss } = result.cells[i]
    const tier = tierFor(soilLoss)
    const [r, g, b] = rgbOf(tier.color)
    const fade = Math.min(1, soilLoss / OVERLAY_FADE_T_HA)
    const offset = i * 4
    image.data[offset] = r
    image.data[offset + 1] = g
    image.data[offset + 2] = b
    image.data[offset + 3] = Math.round(255 * tier.overlayAlpha * fade)
  }
  ctx.putImageData(image, 0, 0)
}

function RiskOverlay({ result }: { result: PredictionResult | null }) {
  const map = useMap()
  const overlayRef = useRef<ImageOverlay | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!result || result.cells.length === 0) {
      overlayRef.current?.remove()
      overlayRef.current = null
      return
    }

    canvasRef.current ??= document.createElement('canvas')
    paintOverlay(canvasRef.current, result)
    const bounds = latLngBounds(
      [result.bounds.south, result.bounds.west],
      [result.bounds.north, result.bounds.east],
    )
    const url = canvasRef.current.toDataURL()

    if (overlayRef.current) {
      overlayRef.current.setBounds(bounds)
      overlayRef.current.setUrl(url)
      return
    }

    overlayRef.current = imageOverlay(url, bounds, {
      opacity: 0.9,
      interactive: false,
    }).addTo(map)
  }, [map, result])

  useEffect(() => {
    return () => {
      overlayRef.current?.remove()
      overlayRef.current = null
    }
  }, [map])

  return null
}

type MapHookProps = { setZoom: React.Dispatch<React.SetStateAction<number>> }

function MapHook({ setZoom }: MapHookProps) {
  const map = useMapEvents({
    zoomend: () => {
      setZoom(map.getZoom())
    },
  })

  useEffect(() => {
    const container = map.getContainer()
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize()
    })

    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
    }
  }, [map])

  return null
}

type MapViewProps = {
  maximized: boolean
  focus: { lat: number; lng: number } | null
  onToggleMaximize: () => void
  sites: Site[]
  onSelectSite: (site: Site) => void
  result: PredictionResult | null
}

function MapView({
  maximized,
  focus,
  onToggleMaximize,
  sites,
  onSelectSite,
  result,
}: MapViewProps) {
  const [map, setMap] = useState<LeafletMap | null>(null)
  const [zoom, setZoom] = useState(4)
  const [basemap, setBasemap] = useState('satellite')

  const updateZoom = (nextZoom: number) => {
    setZoom(nextZoom)
    map?.setZoom(nextZoom)
  }

  useEffect(() => {
    if (!map || !focus) return
    map.flyTo([focus.lat, focus.lng], SITE_ZOOM)
  }, [map, focus])

  return (
    <>
      <MapContainer
        ref={setMap}
        center={[20, 0]}
        zoom={zoom}
        minZoom={2}
        zoomControl={false}
        attributionControl={false}
        className="h-full w-full"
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
        <RiskOverlay result={result} />
        <ClusteredMarkers sites={sites} onSelectSite={onSelectSite} />
        <MapHook setZoom={setZoom} />
      </MapContainer>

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
          <Button variant="ghost-icon" onClick={() => updateZoom(zoom - 1)}>
            <ZoomOut size={20} />
          </Button>

          <Slider
            className="w-32"
            value={[zoom]}
            min={2}
            max={18}
            step={1}
            onValueChange={([nextZoom]) => updateZoom(nextZoom)}
          />

          <Button variant="ghost-icon" onClick={() => updateZoom(zoom + 1)}>
            <ZoomIn size={20} />
          </Button>
        </div>
        <Button variant="circular-icon" onClick={onToggleMaximize}>
          {maximized ? <Minimize size={20} /> : <Maximize size={20} />}
        </Button>
      </div>
    </>
  )
}

export { MapView }
