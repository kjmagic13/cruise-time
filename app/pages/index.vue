<script setup lang="ts">
import { cruises } from '~/data/cruises'

const listQuery = useState<Query>('list-query', () => ({}))
const shortlist = useShortlist()

const state = reactive(defaultState())

useLinkState(
  query => Object.assign(state, fromQuery(query)),
  () => (listQuery.value = toQuery(state)),
)

const results = computed(() => sortCruises(filterCruises(cruises, state), state))
const filtered = computed(() =>
  Boolean(state.q.trim() || state.lines.length || state.from.length || state.ports.length || state.nights.length || state.max !== null))

const maxInput = computed({
  get: () => state.max ?? '',
  set: (v: number | string) => { state.max = typeof v === 'number' && v > 0 ? v : null },
})

function sortBy(key: SortKey) {
  if (state.sort === key) state.dir = state.dir === 'asc' ? 'desc' : 'asc'
  else Object.assign(state, { sort: key, dir: 'asc' })
}
const ariaSort = (key: SortKey) =>
  state.sort !== key ? 'none' : state.dir === 'asc' ? 'ascending' : 'descending'

function clearFilters() {
  const { sort, dir, people } = state
  Object.assign(state, defaultState(), { sort, dir, people })
}

const compareLink = computed(() => ({
  path: '/compare',
  query: { ships: shortlist.ids.value.join(','), ...(state.people !== 2 && { people: String(state.people) }) },
}))
</script>

<template>
  <main>
    <SeaScene :people="state.people" :results="results" :shortlist="shortlist.ids.value" @toggle="shortlist.toggle" />
    <div class="page">
    <section class="filters" aria-label="Filters">
      <TravelerStepper v-model="state.people" />
      <input v-model="state.q" class="control search" type="search" placeholder="Search ship, line or port" aria-label="Search ship, line or port">
      <FilterMenu v-model="state.lines" label="Cruise line" :options="OPTIONS.lines" />
      <FilterMenu v-model="state.from" label="Leaves from" :options="OPTIONS.from" />
      <FilterMenu v-model="state.ports" label="Visits" :options="OPTIONS.ports">
        <fieldset class="mode">
          <legend class="sr-only">Match ports</legend>
          <label><input v-model="state.portMode" type="radio" name="mode" value="any">Any of these</label>
          <label><input v-model="state.portMode" type="radio" name="mode" value="all">All of these</label>
        </fieldset>
      </FilterMenu>
      <fieldset class="nights">
        <legend>Nights</legend>
        <label v-for="n in OPTIONS.nights" :key="n"><input v-model="state.nights" class="sr-only" type="checkbox" :value="n"><span>{{ n }}</span></label>
      </fieldset>
      <label class="budget">
        Max total $
        <input v-model.number="maxInput" class="control" type="number" min="0" step="100" inputmode="numeric" placeholder="Any">
      </label>
    </section>

    <div class="status">
      <p role="status">
        {{ filtered ? `${results.length} of ${cruises.length} cruises` : `${cruises.length} cruises` }}
      </p>
      <button v-if="filtered" type="button" class="link on-sea" @click="clearFilters">Clear filters</button>
      <div class="sort-mobile">
        <select v-model="state.sort" class="control" aria-label="Sort by">
          <option v-for="c in COLUMNS" :key="c.key" :value="c.key">{{ c.label }}</option>
        </select>
        <button type="button" class="control" @click="state.dir = state.dir === 'asc' ? 'desc' : 'asc'">
          {{ state.dir === 'asc' ? 'Ascending' : 'Descending' }}
        </button>
      </div>
      <CopyLink class="copy" />
    </div>

    <!-- Roles are explicit because the table is laid out as cards on small screens. -->
    <table v-if="results.length" role="table" aria-label="Cruises">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader"><span class="sr-only">Shortlist</span></th>
          <th v-for="c in COLUMNS" :key="c.key" role="columnheader" scope="col" :aria-sort="ariaSort(c.key)" :class="{ num: 'numeric' in c }">
            <button type="button" @click="sortBy(c.key)">
              {{ c.key === 'total' ? `Total for ${state.people} with tips` : c.label }}
              <span class="arrow" aria-hidden="true">{{ state.sort === c.key ? (state.dir === 'asc' ? '↑' : '↓') : '' }}</span>
            </button>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="c in results" :key="c.id" role="row" :class="{ starred: shortlist.has(c.id) }">
          <td role="cell" class="c-star"><StarButton :ship="c.ship" :on="shortlist.has(c.id)" @click="shortlist.toggle(c.id)" /></td>
          <td role="cell" class="c-ship">
            <ShipArt :line="c.line" />
            <span><strong>{{ c.ship }}</strong>
              <small>{{ c.line }}<template v-if="c.adultsOnly">, adults only</template></small></span>
          </td>
          <td role="cell" class="c-from">{{ c.from }}</td>
          <td role="cell" class="c-dates">{{ dateLabel(c) }}<DateStrip :cruise="c" /></td>
          <td role="cell" class="num c-nights" data-label="Nights">{{ nightsOf(c) }}</td>
          <td role="cell" class="num c-fare" data-label="Per person">{{ usd(c.fare) }}</td>
          <td role="cell" class="num c-total" :data-label="`For ${state.people}, with tips`">~{{ usd(totalFor(c, state.people)) }}</td>
          <td role="cell" class="num c-pn" data-label="Per night">~{{ usd(perNightFor(c, state.people)) }}</td>
          <td role="cell" class="num c-pd" data-label="Port days">{{ c.portDays }}</td>
          <td role="cell" class="num c-sd" data-label="Sea days">{{ c.seaDays }}</td>
          <td role="cell" class="c-ports">{{ c.ports.join(', ') }}</td>
        </tr>
      </tbody>
    </table>
    <div v-else class="empty">
      <p>No cruises match these filters.</p>
      <button type="button" class="control" @click="clearFilters">Clear filters</button>
    </div>

    <FareNotes :people="state.people" />

    <aside v-if="shortlist.ids.value.length" class="tray" aria-label="Shortlist">
      <span>{{ shortlist.ids.value.length }} shortlisted</span>
      <button type="button" class="link" @click="shortlist.clear()">Clear</button>
      <NuxtLink class="primary" :to="compareLink">Compare</NuxtLink>
    </aside>
    </div>
  </main>
</template>

<style scoped>
.filters { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
.search { flex: 1 1 10rem; }
.mode { display: flex; gap: 1rem; margin: 0 0 .25rem; padding: .25rem .5rem .5rem; border: 0; border-bottom: 1px solid var(--line); }
.mode label { display: flex; align-items: center; gap: .4rem; min-height: 2rem; }
.nights { display: flex; align-items: center; margin: 0 0 0 .5rem; padding: 0; border: 0; }
.nights legend { float: left; margin-right: .5rem; }
.nights span { display: grid; place-items: center; width: 2.25rem; height: 2.5rem; margin-left: -1px; background: var(--surface); color: var(--ink); border: 1px solid var(--line-strong); cursor: pointer; }
.nights label:first-of-type span { border-radius: 6px 0 0 6px; }
.nights label:last-of-type span { border-radius: 0 6px 6px 0; }
.nights :checked + span { background: var(--accent); border-color: var(--accent); color: var(--on-accent); font-weight: 600; }
.nights :focus-visible + span { outline: 2px solid var(--accent); outline-offset: 2px; z-index: 1; }
.nights label { position: relative; }
.budget { display: flex; align-items: center; gap: .4rem; margin-left: .5rem; white-space: nowrap; }
.budget input { width: 6rem; }

.status { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1rem; margin: 1rem 0 .5rem; }
.status p { margin: 0; font-weight: 600; }
.copy { margin-left: auto; }
.sort-mobile { display: none; }

table { width: 100%; border-collapse: separate; border-spacing: 0; background: var(--surface); color: var(--ink); border-radius: 8px; }
th { position: sticky; top: 0; z-index: 5; padding: 0; background: var(--surface); border-bottom: 2px solid var(--ink); text-align: left; vertical-align: bottom; }
th:first-child { border-top-left-radius: 8px; }
th:last-child { border-top-right-radius: 8px; }
th button { position: relative; width: 100%; padding: .6rem 1rem .6rem .5rem; border: 0; background: none; font-size: .8125rem; font-weight: 600; line-height: 1.25; text-align: inherit; color: var(--muted); }
th button:hover, th:not([aria-sort='none']) button { color: var(--ink); }
.arrow { position: absolute; right: .2rem; bottom: .6rem; color: var(--signal); }
.num { text-align: right; }
td { padding: .5rem; border-bottom: 1px solid var(--line); }
td.num { padding-right: 1rem; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover td { background: var(--hover); }
.c-star { width: 2.5rem; padding: 0 0 0 .25rem; }
.c-ship { min-width: 15.75rem; }
.c-ship > .ship { float: left; width: 3.5rem; margin: .35rem .75rem 0 0; }
.c-ship > span { display: block; overflow: hidden; }
.c-ship strong { display: block; font-weight: 700; }
.c-ship small { color: var(--muted); font-size: .8125rem; }
.c-from, .c-dates { white-space: nowrap; }
.c-total { font-size: 1.0625rem; font-weight: 750; }
.c-ports { min-width: 10rem; }

.empty { padding: 3rem 1rem; text-align: center; background: var(--surface); color: var(--ink); border-radius: 8px; }
.tray { position: sticky; bottom: 1rem; z-index: 10; display: flex; align-items: center; gap: 1rem; width: fit-content; margin: 1.5rem auto 0; padding: .5rem .5rem .5rem 1.25rem; background: var(--surface); color: var(--ink); border-radius: 8px; box-shadow: 0 6px 20px rgb(5 25 35 / .3); }

@media (max-width: 1180px) {
  .c-ship { min-width: 0; }
  .sort-mobile { display: flex; order: 1; width: 100%; gap: .5rem; }
  table, tbody { display: block; }
  table { background: none; border: 0; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); visibility: hidden; }
  tbody { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); gap: .75rem; }
  tbody tr {
    display: grid; grid-template-columns: repeat(6, 1fr); gap: .6rem .5rem; align-content: start;
    padding: 1rem; background: var(--surface); border: 1px solid var(--line); border-radius: 8px;
    grid-template-areas:
      'ship ship ship ship ship star'
      'dates dates dates from from from'
      'total total fare fare pn pn'
      'ports ports ports ports ports ports'
      'nights nights pd pd sd sd';
  }
  tbody tr:hover td { background: none; }
  tbody tr.starred { border-color: var(--signal); }
  td, td.num { padding: 0; border: 0; text-align: left; }
  td[data-label]::before { content: attr(data-label); display: block; color: var(--muted); font-size: .8125rem; font-weight: 400; }
  .c-star { grid-area: star; justify-self: end; width: auto; margin: -.5rem -.5rem 0 0; }
  .c-ship { grid-area: ship; } .c-ship strong { font-size: 1.125rem; }
  .c-from { grid-area: from; } .c-dates { grid-area: dates; } .c-nights { grid-area: nights; }
  .c-fare { grid-area: fare; } .c-total { grid-area: total; } .c-pn { grid-area: pn; }
  .c-pd { grid-area: pd; } .c-sd { grid-area: sd; } .c-ports { grid-area: ports; }
}
@media (max-width: 640px) {
  .search { flex-basis: 100%; max-width: none; }
  .nights, .budget { margin-left: 0; }
}
</style>
