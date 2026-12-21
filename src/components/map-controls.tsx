import { ZoomIn, ZoomOut } from 'lucide-react'
import { useId } from 'react'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700'

export type Basemap = 'satellite' | 'streets'

const ZOOM_MIN = 10
const ZOOM_MAX = 18

export function BasemapCard({
  basemap,
  onBasemapChange,
  className = '',
}: {
  basemap: Basemap
  onBasemapChange: (basemap: Basemap) => void
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Basemap"
      className={`w-[122px] rounded-2xl bg-white px-3 py-2 shadow-lg shadow-black/10 ${className}`}
    >
      <label className="flex h-7 cursor-pointer items-center justify-between gap-3">
        <span className="text-[15px] text-green-800">Satellite</span>
        <input
          type="radio"
          name="basemap"
          value="satellite"
          checked={basemap === 'satellite'}
          onChange={() => onBasemapChange('satellite')}
          className={`size-4 shrink-0 appearance-none rounded-full border-2 border-green-800 checked:border-green-800 checked:bg-green-800 ${FOCUS}`}
        />
      </label>
      <label className="flex h-7 cursor-pointer items-center justify-between gap-3">
        <span className="text-[15px] text-green-800">Streets</span>
        <input
          type="radio"
          name="basemap"
          value="streets"
          checked={basemap === 'streets'}
          onChange={() => onBasemapChange('streets')}
          className={`size-4 shrink-0 appearance-none rounded-full border-2 border-green-800 checked:border-green-800 checked:bg-green-800 ${FOCUS}`}
        />
      </label>
    </div>
  )
}

export function ZoomCard({
  zoom,
  onZoomChange,
  className = '',
}: {
  zoom: number
  onZoomChange: (zoom: number) => void
  className?: string
}) {
  const sliderId = useId()
  const percent = ((zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100
  const thumb = 16

  return (
    <div
      className={`flex h-[50px] items-center gap-3 rounded-full bg-white px-4 shadow-lg shadow-black/10 ${className}`}
    >
      <button
        type="button"
        aria-label="Zoom out"
        onClick={() => onZoomChange(Math.max(ZOOM_MIN, zoom - 1))}
        className={`shrink-0 text-green-800 ${FOCUS} rounded-full`}
      >
        <ZoomOut className="size-5" aria-hidden />
      </button>

      <div className="relative flex h-6 min-w-0 flex-1 items-center">
        <span className="absolute inset-x-0 h-[5px] rounded-full bg-gray-200" aria-hidden />
        <span
          className="absolute h-[5px] rounded-full bg-green-800"
          style={{ width: `${percent}%` }}
          aria-hidden
        />
        <span
          className="absolute rounded-full bg-green-800"
          style={{
            width: thumb,
            height: thumb,
            left: `calc(${percent}% - ${(percent / 100) * thumb}px)`,
          }}
          aria-hidden
        />
        <label htmlFor={sliderId} className="sr-only">
          Zoom level
        </label>
        <input
          id={sliderId}
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          step={0.1}
          value={zoom}
          onChange={(event) => onZoomChange(Number(event.target.value))}
          className={`relative h-6 w-full cursor-pointer appearance-none bg-transparent ${FOCUS} [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent`}
        />
      </div>

      <button
        type="button"
        aria-label="Zoom in"
        onClick={() => onZoomChange(Math.min(ZOOM_MAX, zoom + 1))}
        className={`shrink-0 text-green-800 ${FOCUS} rounded-full`}
      >
        <ZoomIn className="size-5" aria-hidden />
      </button>
    </div>
  )
}
