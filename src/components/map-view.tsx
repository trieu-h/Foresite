import { useEffect, useState } from 'react'
import { Icon, type LatLngExpression, type Map as LeafletMap } from 'leaflet'
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import { Maximize, Minimize, ZoomIn, ZoomOut } from 'lucide-react'
import markerIcon from '@/assets/marker.svg'
import 'leaflet/dist/leaflet.css'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { ClusteredMarkers } from '@/components/clustered-markers'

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
  onToggleMaximize: () => void
}

function MapView({ maximized, onToggleMaximize }: MapViewProps) {
  const [map, setMap] = useState<LeafletMap | null>(null)
  const [zoom, setZoom] = useState(4)
  const [basemap, setBasemap] = useState('satellite')

  const updateZoom = (nextZoom: number) => {
    setZoom(nextZoom)
    map?.setZoom(nextZoom)
  }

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
        <ClusteredMarkers markers={markers} />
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
