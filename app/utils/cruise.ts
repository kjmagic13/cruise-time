import { TIP_RATES, type Cruise } from '../data/cruises'

export const MIN_PEOPLE = 1
export const MAX_PEOPLE = 6

export const nightsOf = (c: Cruise) => c.return - c.depart

/**
 * Estimated cost for the whole party. A solo traveler normally pays for both
 * berths, so one person is charged two fares but only one set of tips.
 */
export function totalFor(c: Cruise, people: number): number {
  const fares = Math.max(people, 2) * c.fare
  const tips = people * TIP_RATES[c.line] * nightsOf(c)
  return fares + tips
}

export const perNightFor = (c: Cruise, people: number) => totalFor(c, people) / nightsOf(c)

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' })
export const weekdayOf = (day: number) => weekday.format(Date.UTC(2027, 7, day))
export const isWeekend = (day: number) => ['Sat', 'Sun'].includes(weekdayOf(day))
export const dateLabel = (c: Cruise) =>
  `${weekdayOf(c.depart)} ${c.depart} – ${weekdayOf(c.return)} ${c.return}`

export const travelersLabel = (n: number) => `${n} ${n === 1 ? 'traveler' : 'travelers'}`
