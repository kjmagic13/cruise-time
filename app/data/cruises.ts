export const TIP_RATES = {
  'Carnival': 17,
  'Celebrity': 19.5,
  'Disney': 16,
  'Margaritaville at Sea': 22,
  'MSC': 17,
  'Norwegian': 20,
  'Royal Caribbean': 18.5,
  'Virgin Voyages': 20,
} as const

/** When the fares below were looked up. */
export const FARES_AS_OF = 'Dec 28–29, 2026'

export type CruiseLine = keyof typeof TIP_RATES
export type HomePort = 'Port Canaveral' | 'Miami' | 'Fort Lauderdale'

export interface Cruise {
  id: string
  ship: string
  line: CruiseLine
  from: HomePort
  /** Day of the month, August 2027 */
  depart: number
  /** Day of the month, August 2027 */
  return: number
  /** Lowest balcony fare per person, two to a cabin, taxes and port fees included */
  fare: number
  portDays: number
  seaDays: number
  ports: string[]
  adultsOnly?: boolean
}

type Row = [string, CruiseLine, HomePort, number, number, number, number, number, string[]]

// ship, line, from, depart, return, fare, port days, sea days, ports
const rows: Row[] = [
  ['MSC Seashore', 'MSC', 'Port Canaveral', 22, 26, 423, 2, 1, ['Nassau', 'Ocean Cay']],
  ['Norwegian Escape', 'Norwegian', 'Port Canaveral', 23, 27, 419, 2, 1, ['Nassau', 'Great Stirrup Cay']],
  ['Norwegian Getaway', 'Norwegian', 'Miami', 23, 27, 459, 2, 1, ['Nassau', 'Great Stirrup Cay']],
  ['Carnival Glory', 'Carnival', 'Port Canaveral', 23, 27, 544, 2, 1, ['Celebration Key', 'Nassau']],
  ['Jewel of the Seas', 'Royal Caribbean', 'Fort Lauderdale', 23, 27, 580, 2, 1, ['Key West', 'CocoCay']],
  ['Carnival Sunrise', 'Carnival', 'Miami', 21, 26, 620, 3, 1, ['Half Moon Cay', 'Nassau', 'Celebration Key']],
  ['Mardi Gras', 'Carnival', 'Port Canaveral', 23, 28, 638, 3, 1, ['Celebration Key', 'Nassau', 'Half Moon Cay']],
  ['Carnival Magic', 'Carnival', 'Miami', 22, 28, 730, 3, 2, ['Grand Turk', 'Amber Cove', 'Celebration Key']],
  ['MSC Grandiosa', 'MSC', 'Port Canaveral', 21, 28, 761, 4, 2, ['Nassau', 'Ocean Cay', 'Cozumel', 'Costa Maya']],
  ['Wonder of the Seas', 'Royal Caribbean', 'Miami', 23, 27, 818, 2, 1, ['CocoCay', 'Nassau']],
  ['Adventure of the Seas', 'Royal Caribbean', 'Port Canaveral', 20, 25, 804, 2, 2, ['Bimini', 'Grand Turk']],
  ['Margaritaville Beachcomber', 'Margaritaville at Sea', 'Miami', 21, 28, 849, 3, 3, ['Puerto Plata', 'Ocho Rios', 'Grand Cayman']],
  ['Symphony of the Seas', 'Royal Caribbean', 'Fort Lauderdale', 22, 28, 915, 3, 2, ['CocoCay', 'Cozumel', 'Costa Maya']],
  ['Utopia of the Seas', 'Royal Caribbean', 'Port Canaveral', 23, 27, 987, 2, 1, ['CocoCay', 'Nassau']],
  ['Celebrity Beyond', 'Celebrity', 'Miami', 22, 28, 958, 3, 2, ['Grand Turk', 'Puerto Plata', 'CocoCay']],
  ['Carnival Celebration', 'Carnival', 'Miami', 22, 29, 983, 3, 3, ['Celebration Key', 'San Juan', 'St. Thomas']],
  ['Carnival Vista', 'Carnival', 'Port Canaveral', 21, 28, 1018, 3, 3, ['Celebration Key', 'Montego Bay', 'Grand Cayman']],
  ['Harmony of the Seas', 'Royal Caribbean', 'Port Canaveral', 21, 28, 1149, 3, 3, ['CocoCay', 'St. Thomas', 'St. Maarten']],
  ['Carnival Venezia', 'Carnival', 'Miami', 21, 29, 1189, 3, 4, ['Aruba', 'Bonaire', 'Curaçao']],
  ['MSC World America', 'MSC', 'Miami', 21, 28, 1224, 3, 3, ['Puerto Plata', 'San Juan', 'Ocean Cay']],
  ['Valiant Lady', 'Virgin Voyages', 'Miami', 21, 26, 1250, 2, 2, ['Grand Turk', 'Bimini']],
  ['Norwegian Aqua', 'Norwegian', 'Port Canaveral', 22, 29, 1229, 4, 2, ['Puerto Plata', 'St. Thomas', 'Tortola', 'Great Stirrup Cay']],
  ['Norwegian Aura', 'Norwegian', 'Miami', 21, 28, 1234, 4, 2, ['Puerto Plata', 'St. Thomas', 'Tortola', 'Great Stirrup Cay']],
  ['Disney Dream', 'Disney', 'Port Canaveral', 23, 27, 1433, 2, 1, ['Nassau', 'Castaway Cay']],
  ['Allure of the Seas', 'Royal Caribbean', 'Fort Lauderdale', 21, 29, 1368, 3, 4, ['Curaçao', 'Aruba', 'CocoCay']],
  ['Carnival Festivale', 'Carnival', 'Port Canaveral', 21, 29, 1539, 4, 3, ['St. Thomas', 'San Juan', 'Amber Cove', 'Celebration Key']],
  ['Disney Destiny', 'Disney', 'Fort Lauderdale', 23, 27, 1623, 2, 1, ['Castaway Cay', 'Lookout Cay']],
  ['Celebrity Reflection', 'Celebrity', 'Fort Lauderdale', 20, 29, 1698, 4, 4, ['Grand Cayman', 'Aruba', 'Curaçao', 'Bonaire']],
  ['Disney Fantasy', 'Disney', 'Port Canaveral', 22, 27, 1860, 3, 1, ['Nassau', 'Lookout Cay', 'Castaway Cay']],
  ['Star of the Seas', 'Royal Caribbean', 'Port Canaveral', 22, 29, 2090, 3, 3, ['CocoCay', 'Samaná', 'St. Thomas']],
  ['Hero of the Seas', 'Royal Caribbean', 'Miami', 21, 28, 2108, 3, 3, ['St. Maarten', 'St. Thomas', 'CocoCay']],
  ['Disney Treasure', 'Disney', 'Port Canaveral', 21, 28, 2651, 4, 2, ['Cozumel', 'Grand Cayman', 'Falmouth', 'Castaway Cay']],
]

export const cruises: Cruise[] = rows.map(([ship, line, from, depart, ret, fare, portDays, seaDays, ports]) => ({
  id: ship.toLowerCase().replaceAll(' ', '-'),
  ship, line, from, depart, return: ret, fare, portDays, seaDays, ports,
  adultsOnly: line === 'Virgin Voyages',
}))
