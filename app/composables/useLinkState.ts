/**
 * Keeps page state in the URL so the address can be shared.
 *
 * The pages are prerendered, and while one hydrates Nuxt briefly swaps the
 * address for the prerendered path, without its query. It is restored on
 * app:suspense:resolve, so the link is read then rather than on mount, and
 * nothing is written before that.
 */
export function useLinkState(read: (query: Record<string, unknown>) => void, write: () => Query) {
  const nuxtApp = useNuxtApp()
  const router = useRouter()
  const ready = ref(false)
  let left = false

  function start() {
    if (left) return
    read(router.currentRoute.value.query)
    ready.value = true
  }
  onMounted(() => {
    if (nuxtApp.isHydrating) nuxtApp.hooks.hookOnce('app:suspense:resolve', start)
    else start()
  })
  onBeforeUnmount(() => (left = true))

  watch(write, (query) => {
    // Forced, because right after hydration Nuxt is still putting this same query
    // back in the address bar. An unforced duplicate would cancel that.
    if (ready.value) router.replace({ query, force: true })
  })
  return ready
}
