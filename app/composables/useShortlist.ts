import { parseShips } from '~/utils/list'

const KEY = 'cruise-time:shortlist'

/** Starred cruises, kept in this browser. Empty until mounted, as the page is prerendered. */
export function useShortlist() {
  const ids = useState<string[]>('shortlist', () => [])

  function load() {
    try {
      ids.value = parseShips(localStorage.getItem(KEY) ?? '').map(c => c.id)
    }
    catch { /* storage blocked: the shortlist lasts for this visit only */ }
  }

  function set(next: string[]) {
    ids.value = next
    try {
      localStorage.setItem(KEY, next.join(','))
    }
    catch { /* as above */ }
  }

  const has = (id: string) => ids.value.includes(id)
  const remove = (id: string) => set(ids.value.filter(x => x !== id))
  const toggle = (id: string) => has(id) ? remove(id) : set([...ids.value, id])

  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) load()
  }
  onMounted(() => {
    load()
    window.addEventListener('storage', onStorage)
  })
  onBeforeUnmount(() => window.removeEventListener('storage', onStorage))

  return { ids, has, toggle, remove, clear: () => set([]) }
}
