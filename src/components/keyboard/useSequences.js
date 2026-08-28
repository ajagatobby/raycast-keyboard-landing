import { useMemo, useRef } from 'react'

/** ↑ ↑ ↓ ↓ ← → ← → B A */
export const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'KeyB',
  'KeyA',
]

export function word(text) {
  if (!/^[a-z]+$/i.test(text)) {
    throw new Error(`Easter egg words can only contain letters: ${text}`)
  }
  return [...text.toUpperCase()].map((letter) => `Key${letter}`)
}

// Returns a function to feed each press into. Only the last N presses are kept,
// N being the longest sequence watched.
export default function useSequences(sequences) {
  const history = useRef([])

  return useMemo(() => {
    const longest = Math.max(...sequences.map(({ sequence }) => sequence.length), 0)

    return (code) => {
      const recent = history.current
      recent.push(code)
      recent.splice(0, Math.max(recent.length - longest, 0))

      for (const { sequence, run } of sequences) {
        const offset = recent.length - sequence.length
        if (offset < 0) continue
        if (sequence.every((expected, i) => expected === recent[offset + i])) run()
      }
    }
  }, [sequences])
}
