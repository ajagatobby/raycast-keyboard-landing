import SPRITE from '../../data/switchSprite.json'
import { ASSETS } from './config.js'

// switchSprite.json maps a KeyboardEvent.code to [[downStart, downEnd], [upStart, upEnd]]
// in milliseconds. Keys with no recording of their own borrow a random letter key,
// which keeps fast typing from sounding looped.
const ALIASES = {
  MetaLeft: 'AltLeft',
  MetaRight: 'AltLeft',
  ControlRight: 'ControlLeft',
  AltRight: 'AltLeft',
}

const LETTER_KEY = /^Key[A-Z]$/
const FALLBACKS = Object.entries(SPRITE)
  .filter(([code]) => LETTER_KEY.test(code))
  .map(([, ranges]) => ranges)

export const PRESS = 0
export const RELEASE = 1

let context = null
let buffer = null
let output = null
let loading = null

// Failures are swallowed: a browser that won't decode shouldn't take the scene down.
export function loadSwitchAudio() {
  if (loading) return loading

  loading = (async () => {
    const ctx = new AudioContext()
    try {
      // Safari can't decode Ogg Vorbis, so the mp3 is a real fallback.
      buffer = await decodeFirst(ctx, [ASSETS.audio, ASSETS.audioFallback])
      output = new GainNode(ctx, { gain: 3 })
      output.connect(ctx.destination)
      context = ctx
    } catch {
      ctx.close()
      context = null
      buffer = null
      output = null
    }
  })()

  return loading
}

async function decodeFirst(ctx, sources) {
  let lastError
  for (const url of sources) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`${response.status} for ${url}`)
      return await ctx.decodeAudioData(await response.arrayBuffer())
    } catch (error) {
      lastError = error
    }
  }
  throw lastError
}

// Browsers suspend the context until a gesture; presses are that gesture.
export function resumeSwitchAudio() {
  if (context?.state === 'suspended') context.resume()
}

export function playSwitch(code, phase) {
  if (!context || !buffer || !output) return

  const ranges =
    SPRITE[code] ??
    SPRITE[ALIASES[code]] ??
    FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]

  const range = ranges?.[phase]
  if (!range) return

  const [startMs, endMs] = range
  const source = new AudioBufferSourceNode(context, { buffer })
  source.connect(output)
  source.onended = () => source.disconnect()
  source.start(context.currentTime, startMs / 1000, (endMs - startMs) / 1000)
}
