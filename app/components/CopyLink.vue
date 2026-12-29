<script setup lang="ts">
const status = ref<'idle' | 'copied' | 'failed'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(location.href)
    status.value = 'copied'
  }
  catch {
    status.value = 'failed'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (status.value = 'idle'), 2500)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button type="button" class="control" @click="copy">
    <span aria-live="polite">{{ { idle: 'Copy link', copied: 'Link copied', failed: 'Copy it from the address bar' }[status] }}</span>
  </button>
</template>
