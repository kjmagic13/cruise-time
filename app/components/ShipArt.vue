<script setup lang="ts">
import type { CruiseLine } from '~/data/cruises'

const props = defineProps<{ line: CruiseLine }>()
const paint = computed(() => LIVERIES[props.line])
</script>

<template>
  <svg class="ship" viewBox="0 0 120 50" aria-hidden="true">
    <template v-for="n in (paint.funnels ?? 1)" :key="n">
      <g :transform="`translate(${n === 2 ? 30 : 0} 0)`">
        <path d="M25 14 29 2h12l-2 12z" :fill="paint.funnel" />
        <path d="M28 5 29 2h12l-.5 3z" :fill="paint.tip" />
        <path d="M25 14 29 2h4l-3 12z" fill="#04202e" opacity=".22" />
      </g>
    </template>
    <path d="M70 14V6h1.5v8zM66 8h9v1.2h-9z" class="deck" />
    <path d="M20 13h62l5 5H16zM13 18h79l6 6H9zM7 24h97l6 7H4z" class="deck" />
    <path d="M20 13h7v5H16zM13 18h9v6H9zM7 24h10v7H4z" fill="#04202e" opacity=".16" />
    <path d="M24 15.8h52M18 21.2h70M14 27.6h84" class="windows" />
    <path d="M82 13h5l5 5h-6zM92 18h3l4 6h-5z" fill="#0c3347" />
    <path d="M2 30h116c-4 7-8 12-14 17H10C5 43 3 37 2 30z" :fill="paint.hull" />
    <path d="M2.4 32.5h114l-1.8 3H3z" :fill="paint.band" />
    <path d="M4.5 39h108c-3 3.500-5.500 6-8.500 8H10c-2.500-2-4.300-4.800-5.500-8z" fill="#04202e" opacity=".22" />
    <path d="M0 47c10-3 20 1 32-1s24 2 38 0 28 2 50 0c-6 3-20 4-60 4S4 49.500 0 47z" class="foam" />
  </svg>
</template>

<style scoped>
.ship { display: block; width: 100%; height: auto; overflow: visible; }
.deck { fill: var(--deck); }
.windows { fill: none; stroke: var(--window); stroke-width: 2; stroke-dasharray: 2.4 1.300; }
.foam { fill: #fff; opacity: .75; }
</style>
