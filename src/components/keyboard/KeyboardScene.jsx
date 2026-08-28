import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { WebGPURenderer } from 'three'
import * as motion from 'motion/react-client'
import { useInView, useReducedMotion } from 'motion/react'
import { ASSETS, CAMERA, DEFAULTS } from './config.js'
import Keyboard from './Keyboard.jsx'
import CameraRig from './CameraRig.jsx'
import TuningPanel from './TuningPanel.jsx'
import useSequences, { KONAMI, word } from './useSequences.js'
import styles from './KeyboardScene.module.css'

// Falls back to WebGL2 on its own; the TSL material compiles for either backend.
async function createRenderer(props) {
  const renderer = new WebGPURenderer({ ...props, antialias: true })
  await renderer.init()
  return renderer
}

export default function KeyboardScene() {
  // Revealed only once the first frame has rendered, so nothing pops in half-loaded.
  const [ready, setReady] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useState(DEFAULTS)

  const root = useRef(null)
  const inView = useInView(root)
  const prefersReducedMotion = !!useReducedMotion()

  const handleReady = useCallback(() => setReady(true), [])

  const updateSetting = useCallback((name, value) => {
    // onChange(null, object) replaces the whole set; that's the reset path.
    setSettings((current) => (name === null ? value : { ...current, [name]: value }))
  }, [])

  const sequences = useMemo(
    () => [
      { id: 'settings', sequence: KONAMI, run: () => setShowSettings(true) },
      {
        id: 'rick-roll',
        sequence: word('rick'),
        run: () => window.location.assign('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
      },
    ],
    [],
  )

  const handleKeyPress = useSequences(sequences)

  return (
    <motion.div
      ref={root}
      className={styles.scene}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: prefersReducedMotion || ready ? 1 : 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.5, ease: 'easeOut' }}
    >
      <img className={styles.bg} src={ASSETS.bg} alt="" draggable={false} />

      <Canvas
        flat
        className={styles.canvas}
        camera={CAMERA}
        gl={createRenderer}
        frameloop={!ready || inView ? 'always' : 'demand'}
        resize={{ offsetSize: true }}
      >
        <Suspense fallback={null}>
          <Keyboard
            onReady={handleReady}
            isActive={inView}
            onKeyPress={handleKeyPress}
            settings={settings}
          />
        </Suspense>
        <CameraRig active={ready && inView} />
      </Canvas>

      {showSettings && (
        <TuningPanel
          settings={settings}
          onChange={updateSetting}
          onClose={() => setShowSettings(false)}
        />
      )}
    </motion.div>
  )
}
