<script setup lang="ts">
const people = defineModel<number>({ required: true })
</script>

<template>
  <div class="stepper" role="group" aria-label="Number of travelers">
    <button type="button" aria-label="Fewer travelers" :disabled="people <= MIN_PEOPLE" @click="people--">−</button>
    <output aria-live="polite">{{ travelersLabel(people) }}</output>
    <button type="button" aria-label="More travelers" :disabled="people >= MAX_PEOPLE" @click="people++">+</button>
  </div>
</template>

<style scoped>
.stepper { display: inline-flex; align-items: center; background: var(--surface); color: var(--ink); border: 1px solid var(--line-strong); border-radius: 6px; }
button { width: 2.5rem; height: 2.5rem; border: 0; background: none; font-size: 1.25rem; color: var(--accent); }
button:disabled { color: var(--muted); opacity: .5; }
output { min-width: 6.5rem; text-align: center; font-weight: 600; }
</style>
