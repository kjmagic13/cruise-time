import { cruises, type Cruise, type CruiseLine } from '../data/cruises'
import { nightsOf, totalFor, usd } from './cruise'

export interface Livery { hull: string, band: string, funnel: string, tip: string, funnels?: 2 }

/** Simplified paint schemes, so each line is recognisable at a glance. */
export const LIVERIES: Record<CruiseLine, Livery> = {
  'Carnival': { hull: '#1c3578', band: '#e0322b', funnel: '#e0322b', tip: '#1c3578' },
  'Celebrity': { hull: '#22364f', band: '#b9cad6', funnel: '#22364f', tip: '#f4f8fa' },
  'Disney': { hull: '#141c28', band: '#f4b92f', funnel: '#e0322b', tip: '#141c28', funnels: 2 },
  'Margaritaville at Sea': { hull: '#f7fafb', band: '#ff8a3c', funnel: '#12a89d', tip: '#ff8a3c' },
  'MSC': { hull: '#f7fafb', band: '#23395d', funnel: '#23395d', tip: '#f0c64a' },
  'Norwegian': { hull: '#f7fafb', band: '#35b4e8', funnel: '#134a8e', tip: '#35b4e8' },
  'Royal Caribbean': { hull: '#dcebf7', band: '#0a63b0', funnel: '#f7fafb', tip: '#0a63b0' },
  'Virgin Voyages': { hull: '#aeb7c0', band: '#d3122f', funnel: '#d3122f', tip: '#7d0c1d' },
}

export interface Berth { cruise: Cruise, x: number, y: number, width: number }

const LEFT = 14
const RIGHT = 93
const TOP = 9
const BOTTOM = 88

/**
 * Places every ship in the sea, in percentages: left to right by total price
 * (log scale, as fares bunch up at the low end), and nearer the viewer for
 * longer trips. Ships that would collide are staggered within their lane.
 */
export function layoutScene(people: number) {
  const totals = cruises.map(c => totalFor(c, people))
  const low = Math.log(Math.min(...totals))
  const high = Math.log(Math.max(...totals))
  const xOf = (total: number) => LEFT + (Math.log(total) - low) / (high - low) * (RIGHT - LEFT)

  const nights = [...new Set(cruises.map(nightsOf))].sort((a, b) => a - b)
  let cursor = 0
  const lanes = nights.map((n) => {
    const width = 4.2 + (n - 4) * 0.8
    const rows: number[] = []
    const ships = cruises.filter(c => nightsOf(c) === n)
      .sort((a, b) => totalFor(a, people) - totalFor(b, people))
      .map((cruise) => {
        const x = xOf(totalFor(cruise, people))
        let row = rows.findIndex(right => right <= x - width * 0.6)
        if (row < 0) row = rows.length
        rows[row] = x + width * 0.6
        return { cruise, x, row, width }
      })
    const step = 0.7 + n * 0.05
    const start = cursor
    cursor += (rows.length - 1) * step + 1.5
    return { n, start, step, ships }
  })
  const span = cursor - 1.5
  const yOf = (v: number) => TOP + v / span * (BOTTOM - TOP)

  return {
    ships: lanes.flatMap(l => l.ships.map(({ row, ...s }): Berth => ({ ...s, y: yOf(l.start + row * l.step) }))),
    lanes: lanes.map(l => ({ nights: l.n, y: yOf(l.start) })),
    ticks: [500, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000, 15000]
      .filter(t => Math.log(t) >= low - 0.03 && Math.log(t) <= high + 0.03)
      .map(t => ({ label: usd(t), x: xOf(t) })),
  }
}
