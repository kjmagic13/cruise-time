<script setup lang="ts">
import type { Cruise } from '~/data/cruises'

useHead({ title: 'Compare cruises: Cruise Time' })

const listQuery = useState<Query>('list-query', () => ({}))
const shortlist = useShortlist()

const ships = ref<Cruise[]>([])
const people = ref(2)

const ready = useLinkState(
  (query) => {
    // A link's ships win over this browser's shortlist, and never overwrite it.
    ships.value = parseShips(query.ships ?? shortlist.ids.value.join(','))
    people.value = parsePeople(query.people)
  },
  () => ({
    ships: ships.value.map(c => c.id).join(','),
    ...(people.value !== 2 && { people: String(people.value) }),
  }),
)

function remove(c: Cruise) {
  ships.value = ships.value.filter(x => x.id !== c.id)
  shortlist.remove(c.id)
}

const backLink = computed(() => {
  const { people: _, ...rest } = listQuery.value
  return { path: '/', query: { ...rest, ...(people.value !== 2 && { people: String(people.value) }) } }
})

interface Row {
  label: string
  show: (c: Cruise) => string | number
  /** Set where one value is plainly better, to mark the best */
  rank?: (c: Cruise) => number
  best?: string
}
const rows = computed<Row[]>(() => [
  { label: `Total for ${people.value} with tips`, show: c => `~${usd(totalFor(c, people.value))}`, rank: c => totalFor(c, people.value), best: 'Lowest' },
  { label: 'Per night', show: c => `~${usd(perNightFor(c, people.value))}`, rank: c => perNightFor(c, people.value), best: 'Lowest' },
  { label: 'Balcony, per person', show: c => usd(c.fare), rank: c => c.fare, best: 'Lowest' },
  { label: 'Nights', show: nightsOf },
  { label: 'Port days', show: c => c.portDays, rank: c => -c.portDays, best: 'Most' },
  { label: 'Sea days', show: c => c.seaDays },
  { label: 'From', show: c => c.from },
])
function isBest(row: Row, c: Cruise) {
  if (!row.rank || ships.value.length < 2) return false
  const values = ships.value.map(row.rank)
  const best = Math.min(...values)
  return row.rank(c) === best && values.some(v => v !== best)
}
</script>

<template>
  <main class="page">
    <NuxtLink class="link on-sea" :to="backLink">← All cruises</NuxtLink>
    <header class="top">
      <h1>Compare</h1>
      <div class="actions">
        <TravelerStepper v-model="people" />
        <CopyLink v-if="ships.length" />
      </div>
    </header>

    <div v-if="ships.length" class="scroll" tabindex="0" role="region" aria-label="Comparison table">
      <table>
        <thead>
          <tr>
            <td />
            <th v-for="c in ships" :key="c.id" scope="col">
              <div class="view"><ShipArt :line="c.line" /></div>
              <strong>{{ c.ship }}</strong>
              <small>{{ c.line }}<template v-if="c.adultsOnly">, adults only</template></small>
              <button type="button" class="link" :aria-label="`Remove ${c.ship}`" @click="remove(c)">Remove</button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.label">
            <th scope="row">{{ row.label }}</th>
            <td v-for="c in ships" :key="c.id" :class="{ best: isBest(row, c) }">
              {{ row.show(c) }}<small v-if="isBest(row, c)">{{ row.best }}</small>
            </td>
          </tr>
          <tr>
            <th scope="row">Dates, Aug 2027</th>
            <td v-for="c in ships" :key="c.id">{{ dateLabel(c) }}<DateStrip :cruise="c" /></td>
          </tr>
          <tr>
            <th scope="row">Ports</th>
            <td v-for="c in ships" :key="c.id"><ul><li v-for="p in c.ports" :key="p">{{ p }}</li></ul></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else-if="ready" class="empty">
      <p>Nothing to compare yet. Star a few cruises in the list and they'll show up here.</p>
      <NuxtLink class="primary" :to="backLink">Browse cruises</NuxtLink>
    </div>

    <FareNotes v-if="ships.length" :people="people" />
  </main>
</template>

<style scoped>
.page > .link { display: inline-block; margin-bottom: .5rem; }
.actions { display: flex; flex-wrap: wrap; gap: .5rem; }
.scroll { overflow-x: auto; background: var(--surface); color: var(--ink); border-radius: 8px; }
table { width: 100%; border-collapse: separate; border-spacing: 0; }
th, td { padding: .7rem 1rem; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); }
tbody tr:last-child > * { border-bottom: 0; }
thead > tr > * { border-bottom: 2px solid var(--ink); }
thead th { min-width: 13rem; padding-top: 0; }
.view { margin: 0 -1rem .75rem; padding: 2.25rem 1.25rem 1.25rem; background: linear-gradient(var(--sky-high), var(--sky-low) 72%, var(--sea-far) 72%, var(--sea-near)); }
.view .ship { max-width: 13rem; margin: 0 auto; }
thead strong { display: block; font-size: 1.0625rem; font-weight: 650; }
thead small { display: block; margin-bottom: .25rem; color: var(--muted); font-weight: 400; }
tr > :first-child { position: sticky; left: 0; z-index: 1; min-width: 9rem; background: var(--surface); }
tbody tr:first-child td { font-size: 1.5rem; font-weight: 750; line-height: 1.2; }
tbody tr:first-child small { font-size: .875rem; }
tbody th { color: var(--muted); font-size: .875rem; font-weight: 600; }
.best { font-weight: 700; }
.best small { margin-left: .5rem; color: var(--signal); font-weight: 600; }
ul { margin: 0; padding: 0; list-style: none; }
.empty { padding: 3rem 1rem; text-align: center; background: var(--surface); color: var(--ink); border-radius: 8px; }
.empty p { margin: 0 0 1.25rem; }
@media (max-width: 640px) {
  th, td { padding: .6rem .7rem; }
  tr > :first-child { min-width: 6.5rem; max-width: 6.5rem; }
  thead th { min-width: 10.5rem; padding-top: 0; }
  .view { margin: 0 -.7rem .6rem; }
}
</style>
