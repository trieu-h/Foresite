import { HIGH_RISK_MIN_T_HA } from '@/features/site-detail/risk'

export type MapLayer = 'forecast-event' | 'design-storm' | 'site-susceptibility'
export type ScenarioMode = 'demo' | 'live' | 'custom'

export interface PredictionRequest {
  siteId: string
  layer: MapLayer
  mode: ScenarioMode
  constructionPhase: number // 0..1, slider shown as 1.00
  soilType: string
  forceAlert: boolean
}

export interface Cell {
  row: number
  col: number
  lat: number
  lng: number
  soilLoss: number // t/ha
  slope: number // degrees
  lsFactor: number
  kFactor: number
  ndvi: number
  distToWater: number // m
  flowAccumulation: number // cells
}

export interface PredictionResult {
  rainfallMmHr: number
  meanRisk: number // t/ha
  highRiskCells: number
  totalCells: number
  rows: number
  cols: number
  bounds: { west: number; south: number; east: number; north: number } // grid extent, lng/lat
  cells: Cell[]
}

/**
 * MOCK ONLY. The prediction service does not exist yet; everything below this
 * line is throwaway. Replace the body of runPrediction and nothing else.
 */

/** Mock grid size, chosen to match the "44/13,524" stat card. Not a product fact. */
const ROWS = 92
const COLS = 147

/** Roughly a 2 km box, so the Phase 2 overlay has a real footprint. */
const SPAN_KM = 2
const KM_PER_DEG_LAT = 110.574

const SITE_CENTERS: Record<string, { lat: number; lng: number }> = {
  calgary_site: { lat: 50.98731, lng: -114.14087 },
}
const DEFAULT_CENTER = SITE_CENTERS.calgary_site

interface LayerProfile {
  corePeak: number
  coreSigma: number
  shoulderPeak: number
  shoulderSigma: number
  /** Different salt means a visibly different texture, not just a rescale. */
  salt: number
}

/**
 * Each layer gets its own grid. Two stacked gaussians: a broad shoulder that
 * gives the concentric rings and a narrow core that produces the handful of
 * high-risk cells. Sigmas are fractions of the grid span, so the footprint stays
 * round on the ground rather than stretching with the row/column aspect.
 * forecast-event is tuned so the default request reproduces the reference's
 * 0.52 t/ha and 44/13,524; the other two are invented shapes.
 */
const LAYER_PROFILES: Record<MapLayer, LayerProfile> = {
  'forecast-event': { corePeak: 220, coreSigma: 0.019, shoulderPeak: 0.6, shoulderSigma: 0.4, salt: 7 },
  'design-storm': { corePeak: 430, coreSigma: 0.027, shoulderPeak: 1.4, shoulderSigma: 0.46, salt: 11 },
  'site-susceptibility': { corePeak: 46, coreSigma: 0.055, shoulderPeak: 0.3, shoulderSigma: 0.52, salt: 19 },
}

/** Terrain does not change with the displayed layer, so it uses one fixed shape. */
const TERRAIN_PROFILE = LAYER_PROFILES['forecast-event']

/** Noise lattice in cells. Per-cell white noise makes the overlay look like static. */
const NOISE_LATTICE = 10

/** Demo is the only mode with a confirmed number. Live/Custom are placeholders. */
const MODE_RAINFALL: Record<ScenarioMode, number> = {
  demo: 25,
  live: 25,
  custom: 25,
}

/** "Option 2/3/4" are Figma placeholders, kept until the real soil list arrives. */
export const SOIL_TYPES = [
  'Auto-detect (site soil data)',
  'Option 2',
  'Option 3',
  'Option 4',
] as const

/** Soil type only shifts the K factor. Option 2-4 are placeholders too. */
const SOIL_K_FACTOR: Record<string, number> = {
  'Auto-detect (site soil data)': 0.0104,
  'Option 2': 0.021,
  'Option 3': 0.0315,
  'Option 4': 0.042,
}

/** Seeded hash, so the grid is identical between runs. */
function latticeNoise(row: number, col: number, salt: number): number {
  let h = (row * 73856093) ^ (col * 19349663) ^ (salt * 83492791)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Smoothly interpolated value noise, so neighbouring cells stay related. */
function smoothNoise(row: number, col: number, salt: number): number {
  const r0 = Math.floor(row / NOISE_LATTICE)
  const c0 = Math.floor(col / NOISE_LATTICE)
  const tr = ease(row / NOISE_LATTICE - r0)
  const tc = ease(col / NOISE_LATTICE - c0)
  const top = mix(latticeNoise(r0, c0, salt), latticeNoise(r0, c0 + 1, salt), tc)
  const bottom = mix(latticeNoise(r0 + 1, c0, salt), latticeNoise(r0 + 1, c0 + 1, salt), tc)
  return mix(top, bottom, tr)
}

function ease(t: number): number {
  return t * t * (3 - 2 * t)
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function round(value: number, places: number): number {
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}

export async function runPrediction(req: PredictionRequest): Promise<PredictionResult> {
  // Artificial latency so the loading state is real and testable.
  await new Promise((resolve) => setTimeout(resolve, 600))

  const center = SITE_CENTERS[req.siteId] ?? DEFAULT_CENTER
  const halfLat = SPAN_KM / 2 / KM_PER_DEG_LAT
  const halfLng = halfLat / Math.cos((center.lat * Math.PI) / 180)
  const bounds = {
    west: center.lng - halfLng,
    south: center.lat - halfLat,
    east: center.lng + halfLng,
    north: center.lat + halfLat,
  }

  const rainfallMmHr = MODE_RAINFALL[req.mode]
  const kBase = SOIL_K_FACTOR[req.soilType] ?? SOIL_K_FACTOR[SOIL_TYPES[0]]
  const profile = LAYER_PROFILES[req.layer]
  const gain =
    (0.35 + 0.65 * req.constructionPhase) *
    (rainfallMmHr / MODE_RAINFALL.demo) *
    (req.forceAlert ? 3 : 1)

  const midRow = (ROWS - 1) / 2
  const midCol = (COLS - 1) / 2
  const cells: Cell[] = []
  let total = 0
  let highRiskCells = 0

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const d2 = ((row - midRow) / ROWS) ** 2 + ((col - midCol) / COLS) ** 2
      const core = profile.corePeak * Math.exp(-d2 / (profile.coreSigma * profile.coreSigma))
      const shoulder =
        profile.shoulderPeak * Math.exp(-d2 / (profile.shoulderSigma * profile.shoulderSigma))
      const soilLoss =
        (core + shoulder) * (0.9 + 0.2 * smoothNoise(row, col, profile.salt)) * gain

      // 0..1 shape of the terrain, used to ramp the cell fields below.
      const terrainCore =
        TERRAIN_PROFILE.corePeak *
        Math.exp(-d2 / (TERRAIN_PROFILE.coreSigma * TERRAIN_PROFILE.coreSigma))
      const terrainShoulder =
        TERRAIN_PROFILE.shoulderPeak *
        Math.exp(-d2 / (TERRAIN_PROFILE.shoulderSigma * TERRAIN_PROFILE.shoulderSigma))
      const g =
        (terrainCore + terrainShoulder) /
        (TERRAIN_PROFILE.corePeak + TERRAIN_PROFILE.shoulderPeak)

      total += soilLoss
      if (soilLoss >= HIGH_RISK_MIN_T_HA) highRiskCells++

      cells.push({
        row,
        col,
        lat: bounds.north - ((row + 0.5) / ROWS) * (bounds.north - bounds.south),
        lng: bounds.west + ((col + 0.5) / COLS) * (bounds.east - bounds.west),
        soilLoss,
        // Terrain and hydrology fields are placeholders anchored to the
        // reference cell's values; they ramp with the blob, nothing more.
        slope: round(0.5 + 14 * g, 1),
        lsFactor: round(0.04 + 1.6 * g, 2),
        kFactor: round(kBase + 0.012 * g, 4),
        ndvi: g < 0.02 ? -1 : round(0.6 - 0.7 * g, 2),
        distToWater: Math.round((100 + 1900 * g) / 50) * 50,
        flowAccumulation: 1 + Math.round(900 * g * g),
      })
    }
  }

  return {
    rainfallMmHr,
    meanRisk: total / cells.length,
    highRiskCells,
    totalCells: cells.length,
    rows: ROWS,
    cols: COLS,
    bounds,
    cells,
  }
}

export function cellAt(result: PredictionResult, row: number, col: number): Cell | undefined {
  if (row < 0 || row >= result.rows || col < 0 || col >= result.cols) return undefined
  return result.cells[row * result.cols + col]
}
