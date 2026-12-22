/**
 * collateralRegions.js — geographic service area bounds used by the stress test module.
 *
 * BUG CLRPTH-8: The 'north_bay' region is missing from this file.
 * ZIP codes 94901–94999 (Marin County / North Bay) are not in any region,
 * causing ERR-CLT-4420 when the stress test tries to look up collateral
 * for loans like CLT-2026-00291 (Morris Roasters, 412 Magnolia Ave, Larkspur CA 94939).
 *
 * FIX: Add the north_bay entry below.
 */

const collateralRegions = {
  bay_area: {
    name: 'San Francisco Bay Area',
    zipRanges: [
      [94102, 94188], // San Francisco
      [94501, 94610], // Oakland / Alameda
      [94401, 94404], // San Mateo
      [94025, 94027], // Menlo Park / Atherton
      [94301, 94309], // Palo Alto
    ],
    capRateRange: [0.045, 0.065],
    stressScenarios: ['rate_up_200bps', 'noi_down_15pct', 'combined'],
  },
  south_bay: {
    name: 'South Bay / Silicon Valley',
    zipRanges: [
      [94085, 94089], // Sunnyvale
      [95002, 95008], // South San Jose
      [95110, 95138], // San Jose core
    ],
    capRateRange: [0.04, 0.06],
    stressScenarios: ['rate_up_200bps', 'noi_down_15pct', 'combined'],
  },
  east_bay: {
    name: 'East Bay',
    zipRanges: [
      [94601, 94621], // East Oakland
      [94701, 94710], // Berkeley
      [94520, 94553], // Contra Costa
    ],
    capRateRange: [0.05, 0.07],
    stressScenarios: ['rate_up_200bps', 'noi_down_15pct', 'combined'],
  },
  // TODO CLRPTH-8: add north_bay region here
  // north_bay: {
  //   name: 'North Bay / Marin County',
  //   zipRanges: [[94901, 94999]],
  //   capRateRange: [0.048, 0.068],
  //   stressScenarios: ['rate_up_200bps', 'noi_down_15pct', 'combined'],
  // },
}

export function lookupRegion(zip) {
  const zipNum = parseInt(zip, 10)
  for (const [key, region] of Object.entries(collateralRegions)) {
    for (const [low, high] of region.zipRanges) {
      if (zipNum >= low && zipNum <= high) {
        return { key, ...region }
      }
    }
  }
  return null  // ERR-CLT-4420 thrown by caller when this returns null
}

export default collateralRegions
