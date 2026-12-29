import { describe, expect, it } from 'vitest'
import { cruises } from '../app/data/cruises'
import { nightsOf, perNightFor, totalFor } from '../app/utils/cruise'
import { defaultState, filterCruises, fromQuery, parseShips, sortCruises, toQuery } from '../app/utils/list'

// Nights, total for 2 and per night, as quoted in the original table, in order.
const quoted = [
  [4, 982, 246], [4, 998, 250], [4, 1078, 270], [4, 1224, 306], [4, 1308, 327], [5, 1410, 282],
  [5, 1446, 289], [6, 1664, 277], [7, 1760, 251], [4, 1784, 446], [5, 1793, 359], [7, 2006, 287],
  [6, 2052, 342], [4, 2122, 531], [6, 2150, 358], [7, 2204, 315], [7, 2274, 325], [7, 2557, 365],
  [8, 2650, 331], [7, 2686, 384], [5, 2700, 540], [7, 2738, 391], [7, 2748, 393], [4, 2994, 749],
  [8, 3032, 379], [8, 3350, 419], [4, 3374, 844], [9, 3747, 416], [5, 3880, 776], [7, 4439, 634],
  [7, 4475, 639], [7, 5526, 789],
]
const ids = (list: { id: string }[]) => list.map(c => c.id)

describe('data', () => {
  it('reproduces every quoted total', () => {
    expect(cruises).toHaveLength(32)
    cruises.forEach((c, i) => {
      const [nights, total, perNight] = quoted[i]!
      expect(nightsOf(c), c.ship).toBe(nights)
      expect(totalFor(c, 2), c.ship).toBe(total)
      // Quoted figures are rounded to the dollar, with halves going either way.
      expect(Math.abs(perNightFor(c, 2) - perNight!), c.ship).toBeLessThanOrEqual(0.5)
      expect(c.portDays + c.seaDays, c.ship).toBe(nights! - 1)
      expect(c.ports, c.ship).toHaveLength(c.portDays)
    })
  })

  it('charges a solo traveler both fares but one set of tips', () => {
    expect(totalFor(cruises[0]!, 1)).toBe(423 * 2 + 17 * 4)
    expect(totalFor(cruises[0]!, 3)).toBe((423 + 17 * 4) * 3)
  })
})

describe('filtering and sorting', () => {
  const find = (patch: object) => filterCruises(cruises, { ...defaultState(), ...patch })

  it('searches without accents or punctuation, across fields', () => {
    expect(find({ q: 'curacao' })).toHaveLength(3)
    expect(ids(find({ q: 'st thomas disney' }))).toEqual([])
    expect(ids(find({ q: 'royal st. thomas miami' }))).toEqual(['hero-of-the-seas'])
  })

  it('matches any or all ports', () => {
    const ports = ['Aruba', 'Bonaire']
    expect(find({ ports })).toHaveLength(3)
    expect(ids(find({ ports, portMode: 'all' }))).toEqual(['carnival-venezia', 'celebrity-reflection'])
  })

  it('applies the budget to the whole party', () => {
    expect(ids(find({ max: 1000 }))).toEqual(['msc-seashore', 'norwegian-escape'])
    expect(find({ max: 1000, people: 3 })).toEqual([])
  })

  it('sorts numbers both ways', () => {
    expect(sortCruises(cruises, { sort: 'fare', dir: 'asc', people: 2 })[0]!.id).toBe('norwegian-escape')
    expect(sortCruises(cruises, { sort: 'fare', dir: 'desc', people: 2 })[0]!.id).toBe('disney-treasure')
  })
})

describe('links', () => {
  it('round-trips the state and keeps the default URL clean', () => {
    expect(toQuery(defaultState())).toEqual({})
    const state = {
      q: 'seas', lines: ['Royal Caribbean'], from: ['Miami'], ports: ['CocoCay', 'Curaçao'],
      portMode: 'all' as const, nights: [4, 7], max: 5000, sort: 'nights' as const, dir: 'desc' as const, people: 4,
    }
    expect(fromQuery(toQuery(state))).toEqual(state)
  })

  it('ignores junk', () => {
    expect(fromQuery({ line: 'Nope', nights: '99', max: 'x', sort: 'evil', people: '400' })).toEqual(defaultState())
    expect(ids(parseShips('disney-dream,nope,disney-dream'))).toEqual(['disney-dream'])
  })
})
