export type RiskTier = 'negligible' | 'low' | 'moderate' | 'high' | 'severe'

export interface RiskTierSpec {
  tier: RiskTier
  /** Lower bound in t/ha, inclusive. */
  min: number
  /** Range text exactly as the Figma writes it, missing space in "1-5t/ha" included. */
  range: string
  label: string
  color: string
  /** Alpha the Phase 2 canvas overlay paints this tier at, sampled from the reference. */
  overlayAlpha: number
}

/** Single source of truth for the legend, the overlay and the Cell Inspector. */
export const RISK_TIERS: readonly RiskTierSpec[] = [
  { tier: 'negligible', min: 0, range: '0-1 t/ha', label: 'Negligible', color: '#000000', overlayAlpha: 0.55 },
  { tier: 'low', min: 1, range: '1-5t/ha', label: 'Low', color: '#7519b2', overlayAlpha: 0.7 },
  { tier: 'moderate', min: 5, range: '5-15 t/ha', label: 'Moderate', color: '#b219b0', overlayAlpha: 0.78 },
  { tier: 'high', min: 15, range: '15-50 t/ha', label: 'High', color: '#df206c', overlayAlpha: 0.85 },
  { tier: 'severe', min: 50, range: '50+ t/ha', label: 'Severe', color: '#eb957b', overlayAlpha: 0.9 },
]

/**
 * Soil loss at which the overlay reaches full tier alpha. Below it the alpha
 * ramps to zero, so the footprint fades out like the reference instead of
 * painting a hard-edged rectangle over the whole grid.
 */
export const OVERLAY_FADE_T_HA = 1

/** ASSUMPTION, unconfirmed: "high-risk" is the High and Severe tiers. */
export const HIGH_RISK_MIN_T_HA = 15

export function tierFor(soilLoss: number): RiskTierSpec {
  let match = RISK_TIERS[0]
  for (const spec of RISK_TIERS) {
    if (soilLoss >= spec.min) match = spec
  }
  return match
}
