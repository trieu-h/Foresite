// maplibre-gl v6 has no default export, so this is a namespace import rather
// than the `import maplibregl from 'maplibre-gl'` the build guide describes.
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
// Vite's dep optimiser rewrites import.meta.url, so maplibre cannot find its own
// worker next to the bundle. Point it at a worker Vite builds and serves itself.
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef } from 'react'
import type { Cell, PredictionResult } from '@/features/site-detail/api/prediction'
import type { Basemap } from '@/features/site-detail/components/MapControls'
import { cellIndexAt, cornersOf, paintOverlay } from '@/features/site-detail/map/overlay'

maplibregl.setWorkerUrl(maplibreWorkerUrl)

const OVERLAY_ID = 'risk-overlay'

/** Keyless vector basemap. */
const STREETS_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

// TODO: confirm imagery terms before the public launch
type MapStyle = NonNullable<maplibregl.MapOptions['style']>

const SATELLITE_STYLE: MapStyle = {
  version: 8,
  sources: {
    'esri-world-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        'Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    },
  },
  layers: [{ id: 'esri-world-imagery', type: 'raster', source: 'esri-world-imagery' }],
}

function styleFor(basemap: Basemap): MapStyle {
  return basemap === 'satellite' ? SATELLITE_STYLE : STREETS_STYLE
}

export interface SiteMapProps {
  center: { lat: number; lng: number }
  result: PredictionResult | null
  selectedCell: Cell | null
  onCellSelect: (position: { row: number; col: number }) => void
  basemap: Basemap
  zoom: number
  onZoomChange: (zoom: number) => void
  className?: string
}

export function SiteMap({
  center,
  result,
  selectedCell,
  onCellSelect,
  basemap,
  zoom,
  onZoomChange,
  className = '',
}: SiteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const appliedBasemapRef = useRef<Basemap | null>(null)
  // isStyleLoaded() can sit false while an unrelated style source settles, so
  // track the style.load event instead before touching sources.
  const styleReadyRef = useRef(false)
  const syncOverlayRef = useRef<() => void>(() => {})

  // Props the map's own listeners read; kept off the mount effect's deps so the
  // map is built exactly once.
  const resultRef = useRef<PredictionResult | null>(null)
  const onCellSelectRef = useRef(onCellSelect)
  const onZoomChangeRef = useRef(onZoomChange)
  const initialRef = useRef({ center, zoom, basemap })

  useEffect(() => {
    resultRef.current = result
    onCellSelectRef.current = onCellSelect
    onZoomChangeRef.current = onZoomChange
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const initial = initialRef.current

    const map = new maplibregl.Map({
      container,
      style: styleFor(initial.basemap),
      center: [initial.center.lng, initial.center.lat],
      zoom: initial.zoom,
      // Licence requirement: attribution stays on and visible.
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    })
    mapRef.current = map
    appliedBasemapRef.current = initial.basemap
    map.touchZoomRotate.disableRotation()

    // setStyle throws the overlay away with the rest of the style's sources, so
    // this runs again on every style.load as well as on every new result.
    const syncOverlay = () => {
      const current = resultRef.current
      if (!current || !styleReadyRef.current) return
      canvasRef.current ??= document.createElement('canvas')
      paintOverlay(canvasRef.current, current)
      const corners = cornersOf(current.bounds)

      const existing = map.getSource<maplibregl.ImageSource>(OVERLAY_ID)
      if (existing) {
        existing.updateImage({ image: canvasRef.current, coordinates: corners })
        return
      }
      map.addSource(OVERLAY_ID, {
        type: 'image',
        url: canvasRef.current.toDataURL(),
        coordinates: corners,
      })
      map.addLayer({
        id: OVERLAY_ID,
        type: 'raster',
        source: OVERLAY_ID,
        paint: { 'raster-opacity': 0.9, 'raster-fade-duration': 0 },
      })
    }
    syncOverlayRef.current = syncOverlay

    const handleStyleLoad = () => {
      styleReadyRef.current = true
      syncOverlay()
    }

    const handleClick = (event: maplibregl.MapMouseEvent) => {
      const current = resultRef.current
      if (!current) return
      const position = cellIndexAt(current, event.lngLat.lng, event.lngLat.lat)
      if (position) onCellSelectRef.current(position)
    }

    const handleZoom = () => onZoomChangeRef.current(map.getZoom())

    map.on('style.load', handleStyleLoad)
    map.on('click', handleClick)
    map.on('zoom', handleZoom)

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      appliedBasemapRef.current = null
      styleReadyRef.current = false
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || appliedBasemapRef.current === basemap) return
    appliedBasemapRef.current = basemap
    styleReadyRef.current = false
    // 'style.load' puts the overlay back; the marker is a DOM node and survives.
    map.setStyle(styleFor(basemap))
  }, [basemap])

  useEffect(() => {
    resultRef.current = result
    syncOverlayRef.current()
  }, [result])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (!selectedCell) {
      markerRef.current?.remove()
      markerRef.current = null
      return
    }
    const position: [number, number] = [selectedCell.lng, selectedCell.lat]
    if (markerRef.current) {
      markerRef.current.setLngLat(position)
      return
    }
    const element = document.createElement('div')
    element.className = 'size-[18px] rounded-full border-2 border-green-500 bg-green-800'
    markerRef.current = new maplibregl.Marker({ element }).setLngLat(position).addTo(map)
  }, [selectedCell])

  useEffect(() => {
    const map = mapRef.current
    if (!map || Math.abs(map.getZoom() - zoom) < 0.01) return
    map.zoomTo(zoom, { duration: 150 })
  }, [zoom])

  // maplibre-gl.css forces position:relative on its container, so the page's
  // positioning lives on the wrapper and the container just fills it.
  return (
    <div className={className}>
      <div ref={containerRef} className="size-full" />
    </div>
  )
}
