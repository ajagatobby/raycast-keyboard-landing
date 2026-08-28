import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { Vector3 } from 'three'
import { damp3 } from 'maath/easing'
import {
  CAMERA_LOOK_AT,
  CAMERA_REST,
  CAMERA_SMOOTHING,
  MAX_DELTA,
} from './config.js'

// The intro move: starts overhead and eases back, so the board tilts up at you.
export default function CameraRig({ active }) {
  const camera = useThree((state) => state.camera)
  const prefersReducedMotion = !!useReducedMotion()

  const rest = useMemo(() => new Vector3(...CAMERA_REST), [])
  const target = useMemo(() => new Vector3(...CAMERA_LOOK_AT), [])

  useEffect(() => {
    if (!active || !prefersReducedMotion) return
    camera.position.copy(rest)
    camera.lookAt(target)
  }, [active, camera, prefersReducedMotion, rest, target])

  useFrame((_, rawDelta) => {
    if (!active || prefersReducedMotion) return
    damp3(camera.position, rest, CAMERA_SMOOTHING, Math.min(rawDelta, MAX_DELTA))
    camera.lookAt(target)
  })

  return null
}
