<script setup lang="ts">
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

/** Older copy method, which still works where the clipboard API is blocked. */
function copyBySelection(text: string): boolean {
  const field = document.createElement('textarea')
  field.value = text
  field.readOnly = true // keeps the phone keyboard closed
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
  const focused = document.activeElement
  document.body.append(field)
  field.focus({ preventScroll: true })
  field.setSelectionRange(0, text.length)
  try {
    return document.execCommand('copy')
  }
  catch {
    return false
  }
  finally {
    field.remove()
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true })
  }
}

/** Some mobile browsers reject this, leave it out, or never answer. */
async function copyByApi(text: string): Promise<boolean> {
  try {
    return await Promise.race([
      navigator.clipboard.writeText(text).then(() => true),
      new Promise<boolean>(resolve => setTimeout(resolve, 1000, false)),
    ])
  }
  catch {
    return false
  }
}

async function copy() {
  const url = location.href
  // Selection goes first: it must run during the tap itself, before any waiting.
  if (!copyBySelection(url) && !await copyByApi(url)) {
    window.prompt('Copy this link:', url)
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 2500)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button type="button" class="control" @click="copy">
    <span aria-live="polite">{{ copied ? 'Link copied' : 'Copy link' }}</span>
  </button>
</template>
