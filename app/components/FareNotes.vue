<script setup lang="ts">
import { FARES_AS_OF, TIP_RATES } from '~/data/cruises'

defineProps<{ people: number }>()
const rates = Object.entries(TIP_RATES).map(([line, rate]) => `${line} $${Number.isInteger(rate) ? rate : rate.toFixed(2)}`).join(', ')
</script>

<template>
  <footer class="notes">
    <p v-if="people === 1">
      <strong>For 1 traveler:</strong> totals assume you pay both fares in the cabin, which is the usual solo price, plus one person's tips.
    </p>
    <p v-else-if="people > 2">
      <strong>For {{ people }} travelers:</strong> totals charge everyone the two-to-a-cabin fare. A 3rd or 4th guest in the same cabin usually pays a different rate, so treat these as a rough guide.
    </p>
    <p>Fares are the lowest public balcony prices per person, two to a cabin, with taxes and port fees, as of {{ FARES_AS_OF }}. Check the cruise line for today's price.</p>
    <p>Totals add estimated daily tips per person: {{ rates }}.</p>
  </footer>
</template>

<style scoped>
.notes { max-width: 75ch; margin-top: 1.5rem; color: var(--sea-muted); font-size: .875rem; }
p { margin: 0 0 .5rem; }
strong { color: var(--sea-ink); }
</style>
