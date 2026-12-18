import { useEffect } from 'react'

// Opt in only on long pages that need scroll-linked motion.
export function useMotion(enabled = false) {
  useEffect(() => {
    if (!enabled) return
    const query = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)')
    let dispose
    let version = 0
    async function sync() {
      const current = ++version
      dispose?.()
      dispose = undefined
      if (!query.matches) return
      const { startMotion } = await import('../animations/motion')
      if (current === version) dispose = startMotion()
    }
    sync()
    query.addEventListener('change', sync)
    return () => {
      ++version
      query.removeEventListener('change', sync)
      dispose?.()
    }
  }, [enabled])
}
