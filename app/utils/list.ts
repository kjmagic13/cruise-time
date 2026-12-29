import { cruises, type Cruise } from '../data/cruises'
import { MAX_PEOPLE, MIN_PEOPLE, dateLabel, nightsOf, perNightFor, totalFor } from './cruise'

export const COLUMNS = [
  { key: 'ship', label: 'Cruise' },
  { key: 'from', label: 'From' },
  { key: 'dates', label: 'Dates, Aug 2027' },
  { key: 'nights', label: 'Nights', numeric: true },
  { key: 'fare', label: 'Balcony, per person', numeric: true },
  { key: 'total', label: 'Total with tips', numeric: true },
  { key: 'perNight', label: 'Per night', numeric: true },
  { key: 'portDays', label: 'Port days', numeric: true },
  { key: 'seaDays', label: 'Sea days', numeric: true },
  { key: 'ports', label: 'Ports' },
] as const

export type SortKey = (typeof COLUMNS)[number]['key']

export interface ListState {
  q: string
  lines: string[]
  from: string[]
  ports: string[]
  /** Whether a cruise must visit any or all of the selected ports */
  portMode: 'any' | 'all'
  nights: number[]
  max: number | null
  sort: SortKey
  dir: 'asc' | 'desc'
  people: number
}

export const defaultState = (): ListState => ({
  q: '', lines: [], from: [], ports: [], portMode: 'any', nights: [], max: null,
  sort: 'total', dir: 'asc', people: 2,
})

const unique = <T>(values: T[]) => [...new Set(values)].sort((a, b) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'en'))

export const OPTIONS = {
  lines: unique<string>(cruises.map(c => c.line)),
  from: unique<string>(cruises.map(c => c.from)),
  ports: unique(cruises.flatMap(c => c.ports)),
  nights: unique(cruises.map(nightsOf)),
}

/** Lowercase, without accents or punctuation, so "curacao" and "st thomas" match. */
const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const haystacks = new Map(cruises.map(c => [
  c.id,
  normalize([c.ship, c.line, c.from, dateLabel(c), ...c.ports, c.adultsOnly ? 'adults only' : ''].join(' ')),
]))

export function filterCruises(list: Cruise[], s: ListState): Cruise[] {
  const words = normalize(s.q).split(' ').filter(Boolean)
  return list.filter((c) => {
    const hay = haystacks.get(c.id) ?? ''
    return words.every(w => hay.includes(w))
      && (!s.lines.length || s.lines.includes(c.line))
      && (!s.from.length || s.from.includes(c.from))
      && (!s.ports.length || (s.portMode === 'all'
        ? s.ports.every(p => c.ports.includes(p))
        : s.ports.some(p => c.ports.includes(p))))
      && (!s.nights.length || s.nights.includes(nightsOf(c)))
      && (s.max === null || totalFor(c, s.people) <= s.max)
  })
}

function sortValue(c: Cruise, key: SortKey, people: number): string | number {
  switch (key) {
    case 'dates': return c.depart * 100 + c.return
    case 'nights': return nightsOf(c)
    case 'total': return totalFor(c, people)
    case 'perNight': return perNightFor(c, people)
    case 'ports': return c.ports.join(', ')
    default: return c[key]
  }
}

export function sortCruises(list: Cruise[], s: Pick<ListState, 'sort' | 'dir' | 'people'>): Cruise[] {
  const sign = s.dir === 'asc' ? 1 : -1
  return [...list].sort((a, b) => {
    const x = sortValue(a, s.sort, s.people)
    const y = sortValue(b, s.sort, s.people)
    const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en')
    // Ties always go cheapest first, whichever way the column is sorted.
    return order * sign || totalFor(a, s.people) - totalFor(b, s.people)
  })
}

export type Query = Record<string, string>
type RawQuery = Record<string, unknown>

const text = (v: unknown) => {
  const first = Array.isArray(v) ? v[0] : v
  return typeof first === 'string' ? first : ''
}
const listOf = (v: unknown, allowed: string[]) => {
  const wanted = text(v).split(',')
  return allowed.filter(a => wanted.includes(a))
}

export function parsePeople(v: unknown): number {
  const n = Number(text(v))
  return Number.isInteger(n) && n >= MIN_PEOPLE && n <= MAX_PEOPLE ? n : 2
}

/** Only what differs from the defaults goes in the URL. */
export function toQuery(s: ListState): Query {
  const q: Query = {}
  if (s.q.trim()) q.q = s.q.trim()
  if (s.lines.length) q.line = s.lines.join(',')
  if (s.from.length) q.from = s.from.join(',')
  if (s.ports.length) q.port = s.ports.join(',')
  if (s.ports.length && s.portMode === 'all') q.match = 'all'
  if (s.nights.length) q.nights = s.nights.join(',')
  if (s.max !== null) q.max = String(s.max)
  if (s.sort !== 'total') q.sort = s.sort
  if (s.dir !== 'asc') q.dir = s.dir
  if (s.people !== 2) q.people = String(s.people)
  return q
}

/** Unknown or malformed values are dropped, so an old or edited link still opens. */
export function fromQuery(q: RawQuery): ListState {
  const max = Number(text(q.max))
  return {
    q: text(q.q),
    lines: listOf(q.line, OPTIONS.lines),
    from: listOf(q.from, OPTIONS.from),
    ports: listOf(q.port, OPTIONS.ports),
    portMode: text(q.match) === 'all' ? 'all' : 'any',
    nights: listOf(q.nights, OPTIONS.nights.map(String)).map(Number),
    max: Number.isFinite(max) && max > 0 ? max : null,
    sort: COLUMNS.find(c => c.key === text(q.sort))?.key ?? 'total',
    dir: text(q.dir) === 'desc' ? 'desc' : 'asc',
    people: parsePeople(q.people),
  }
}

export const parseShips = (v: unknown): Cruise[] =>
  [...new Set(text(v).split(','))].flatMap(id => cruises.find(c => c.id === id) ?? [])
