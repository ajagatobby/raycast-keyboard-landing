import { useSyncExternalStore } from 'react'

const EMPTY = () => () => {}

export default function useMediaQuery(query) {
  const list = typeof window === 'undefined' ? null : window.matchMedia(query)

  return useSyncExternalStore(
    list
      ? (onChange) => {
          list.addEventListener('change', onChange)
          return () => list.removeEventListener('change', onChange)
        }
      : EMPTY,
    () => list?.matches ?? false,
    () => false,
  )
}
