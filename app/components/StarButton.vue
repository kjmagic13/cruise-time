<script setup lang="ts">
defineProps<{ ship: string, on: boolean }>()
</script>

<template>
  <button type="button" class="star" :aria-pressed="on" :aria-label="`Shortlist ${ship}`" :title="on ? 'Remove from shortlist' : 'Add to shortlist'">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" /></svg>
  </button>
</template>

<style scoped>
.star { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border: 0; border-radius: 6px; background: none; }
.star:hover { background: var(--hover); }
path { fill: none; stroke: var(--muted); stroke-width: 1.6; stroke-linejoin: round; }
[aria-pressed='true'] path { fill: var(--signal); stroke: var(--signal); }
</style>
