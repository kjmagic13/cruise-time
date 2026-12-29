<script setup lang="ts">
defineProps<{ label: string, options: string[] }>()
const selected = defineModel<string[]>({ required: true })

const root = useTemplateRef<HTMLDetailsElement>('root')

function closeOutside(e: Event) {
  if (root.value?.open && !root.value.contains(e.target as Node)) root.value.open = false
}
function closeOnEscape() {
  if (!root.value?.open) return
  root.value.open = false
  root.value.querySelector('summary')?.focus()
}
onMounted(() => {
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeOutside)
  document.removeEventListener('focusin', closeOutside)
})
</script>

<template>
  <details ref="root" class="menu" @keydown.esc="closeOnEscape">
    <summary class="control" :class="{ active: selected.length }">
      {{ label }}<span v-if="selected.length" class="count">{{ selected.length }}</span>
      <svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
    </summary>
    <div class="panel">
      <slot />
      <div class="options" :class="{ wide: options.length > 12 }">
        <label v-for="o in options" :key="o"><input v-model="selected" type="checkbox" :value="o">{{ o }}</label>
      </div>
    </div>
  </details>
</template>

<style scoped>
.menu { position: relative; }
summary { list-style: none; cursor: pointer; user-select: none; }
summary::-webkit-details-marker { display: none; }
.count { min-width: 1.25rem; padding: 0 .3rem; border-radius: 4px; background: var(--accent); color: var(--on-accent); font-size: .8rem; text-align: center; }
.panel { position: absolute; z-index: 20; top: calc(100% + 4px); left: 0; max-height: min(26rem, 65vh); overflow: auto; padding: .5rem; background: var(--surface); color: var(--ink); border: 1px solid var(--line-strong); border-radius: 6px; box-shadow: 0 8px 24px rgb(5 25 35 / .18); }
.options { display: grid; }
.options.wide { grid-template-columns: auto auto; }
label { display: flex; align-items: center; gap: .5rem; min-height: 2.25rem; padding: 0 .75rem 0 .5rem; border-radius: 4px; white-space: nowrap; cursor: pointer; }
label:hover { background: var(--hover); }
@media (max-width: 640px) {
  .menu { position: static; }
  .panel { left: 0; right: 0; top: auto; margin-top: 4px; }
}
</style>
