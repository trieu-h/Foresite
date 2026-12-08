import type { PredictionResult } from '@/features/site-detail/api/prediction'
import { OVERLAY_FADE_T_HA, tierFor } from '@/features/site-detail/risk'

export type ImageCorners = [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
]

/** MapLibre image sources want the corners clockwise from top-left. */
export function cornersOf(bounds: PredictionResult['bounds']): ImageCorners {
  return [
    [bounds.west, bounds.north],
    [bounds.east, bounds.north],
    [bounds.east, bounds.south],
    [bounds.west, bounds.south],
  ]
}

function rgbOf(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

/**
 * One pixel per cell, so the whole grid is a single raster instead of thousands
 * of features. Row 0 is the north edge, which is also canvas y 0.
 */
export function paintOverlay(canvas: HTMLCanvasElement, result: PredictionResult): void {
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

/** Linear interpolation over the grid's bounding box; null outside it. */
export function cellIndexAt(
  result: PredictionResult,
  lng: number,
  lat: number,
): { row: number; col: number } | null {
  const { bounds, rows, cols } = result
  if (lng < bounds.west || lng > bounds.east || lat < bounds.south || lat > bounds.north) {
    return null
  }
  const col = Math.min(
    cols - 1,
    Math.floor(((lng - bounds.west) / (bounds.east - bounds.west)) * cols),
  )
  const row = Math.min(
    rows - 1,
    Math.floor(((bounds.north - lat) / (bounds.north - bounds.south)) * rows),
  )
  return { row, col }
}
