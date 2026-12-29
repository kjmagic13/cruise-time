<script setup lang="ts">
import { cruises, type Cruise } from '~/data/cruises'

defineProps<{ cruise: Cruise }>()

// Every strip covers the same days, so sailings line up from row to row.
const first = Math.min(...cruises.map(c => c.depart))
const last = Math.max(...cruises.map(c => c.return))
const days = Array.from({ length: last - first + 1 }, (_, i) => first + i)
</script>

<template>
  <span class="strip" aria-hidden="true">
    <i
      v-for="d in days" :key="d"
      :class="{ weekend: isWeekend(d), on: d >= cruise.depart && d <= cruise.return, start: d === cruise.depart, end: d === cruise.return }"
    />
  </span>
</template>

<style scoped>
.strip { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; width: 8.75rem; height: 8px; margin-top: .35rem; }
i { background: var(--day); }
i.weekend { background: var(--weekend); }
i.on { background: var(--accent); }
i.on.weekend { background: var(--accent-deep); }
i.start { border-radius: 4px 0 0 4px; }
i.end { border-radius: 0 4px 4px 0; }
</style>
