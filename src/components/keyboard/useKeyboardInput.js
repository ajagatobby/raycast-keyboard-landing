import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  PRESS,
  RELEASE,
  loadSwitchAudio,
  playSwitch,
  resumeSwitchAudio,
} from './switchAudio.js'

// Physical keys we mirror on the model; modifiers are pointer-only.
const TYPEABLE = /^(Key[A-Z]|Digit[0-9]|Arrow(?:Up|Down|Left|Right))$/
const MODIFIER = /^(Shift|Control|Alt|Meta)(Left|Right)$/

// The keyboard and the pointer can hold the same cap at once, so presses are
// tracked by origin: a cap only pops up once both have let go.
export default function useKeyboardInput({ enabled = true, onPress } = {}) {
  const heldByKeyboard = useRef(new Set())
  const heldByPointer = useRef(new Set())
  const pointerTarget = useRef(null)
  const pressed = useRef(new Set())

  // In a ref so the listeners below never need re-binding.
  const handlers = useRef({ onPress })
  useEffect(() => {
    handlers.current = { onPress }
  })

  const press = useCallback((code) => {
    if (pressed.current.has(code)) return
    pressed.current.add(code)
    resumeSwitchAudio()
    playSwitch(code, PRESS)
    handlers.current.onPress?.(code)
  }, [])

  const release = useCallback((code, silent = false) => {
    if (!pressed.current.has(code)) return
    pressed.current.delete(code)
    if (!silent) playSwitch(code, RELEASE)
  }, [])

  // Drops every held key without a release click, for when focus is lost.
  const releaseAll = useCallback(() => {
    for (const code of pressed.current) release(code, true)
    heldByKeyboard.current.clear()
    heldByPointer.current.clear()
    pointerTarget.current = null
  }, [release])

  useEffect(() => {
    if (!enabled) return

    loadSwitchAudio()

    const controller = new AbortController()
    const { signal } = controller

    const endPointerPress = () => {
      for (const code of heldByPointer.current) {
        if (!heldByKeyboard.current.has(code)) release(code)
      }
      heldByPointer.current.clear()
      pointerTarget.current = null
    }

    window.addEventListener('pointerup', endPointerPress, { signal })
    window.addEventListener('pointercancel', endPointerPress, { signal })

    window.addEventListener(
      'keydown',
      (event) => {
        if (!TYPEABLE.test(event.code)) return
        heldByKeyboard.current.add(event.code)
        press(event.code)
      },
      { signal },
    )

    window.addEventListener(
      'keyup',
      (event) => {
        // macOS swallows keyup for other keys while Cmd is held, so releasing
        // Cmd has to release everything that isn't itself a modifier.
        if (event.code.startsWith('Meta')) {
          for (const code of pressed.current) {
            if (!MODIFIER.test(code)) release(code)
          }
        }
        if (!TYPEABLE.test(event.code)) return
        heldByKeyboard.current.delete(event.code)
        release(event.code)
      },
      { signal },
    )

    window.addEventListener('blur', releaseAll, { signal })
    document.addEventListener('visibilitychange', releaseAll, { signal })

    return () => {
      controller.abort()
      releaseAll()
    }
  }, [enabled, press, release, releaseAll])

  // onPointerOver with the button held is what makes dragging play a glissando.
  const pointerEvents = useMemo(() => {
    const onPointerDown = (event) => {
      event.stopPropagation()
      const code = event.object.name
      if (pointerTarget.current === code) return

      const previous = pointerTarget.current
      if (previous) {
        heldByPointer.current.delete(previous)
        if (!heldByKeyboard.current.has(previous)) release(previous)
      }

      pointerTarget.current = code
      heldByPointer.current.add(code)
      press(code)
    }

    return {
      onPointerDown,
      onPointerOver: (event) => {
        if (event.buttons & 1) onPointerDown(event)
      },
    }
  }, [press, release])

  return { pressed, pointerEvents }
}
